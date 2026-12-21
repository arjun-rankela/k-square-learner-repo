# **Day 5 – Managed Database, HPA and NetworkPolicy**

**Project:** ClaimDesk\
**Objective:** Connect ClaimDesk to an AWS-managed PostgreSQL database, configure automatic scaling and secure application communication using Kubernetes NetworkPolicies.

## **1. AWS Infrastructure**

The existing Kubernetes cluster consists of a master node and a worker node running on AWS EC2 instances.

| Component      | Purpose                                |
| -------------- | -------------------------------------- |
| EC2            | Hosts the Kubernetes cluster           |
| ECR            | Stores Docker images                   |
| RDS / Aurora   | Provides a managed PostgreSQL database |
| Kubernetes     | Manages application deployment         |
| Metrics Server | Collects CPU and memory metrics        |
| HPA            | Automatically scales application pods  |
| NetworkPolicy  | Controls network communication         |

Verify the existing cluster:

```
kubectl get nodes -o wide
kubectl get pods -A
```

## **2. Managed PostgreSQL Database**

Previously, PostgreSQL was running inside Kubernetes. Moving the database to AWS RDS allows application data to remain available independently of the application pods.

### **Database configuration**

| Parameter        | Configuration        |
| ---------------- | -------------------- |
| Database engine  | Aurora PostgreSQL    |
| Cluster name     | claimdesk-pg-cluster |
| Database name    | postgres             |
| Port             | 5432                 |
| Public access    | Disabled             |
| Instance type    | Serverless v2        |
| Minimum capacity | 0.5 ACU              |
| Maximum capacity | 4 ACU                |
| Backup retention | 1 day                |

### **Database creation process**

1. Open AWS RDS.
2. Create a DB subnet group.
3. Create a database security group.
4. Allow PostgreSQL port 5432 from the Kubernetes node security group.
5. Create an Aurora PostgreSQL cluster.
6. Wait until the database becomes available.
7. Copy the writer endpoint.

Verify the database:

```
aws rds describe-db-clusters --output table
```

### **Writer and reader endpoints**

- Writer endpoint: Handles database read and write operations.
- Reader endpoint: Handles read operations and helps distribute database load.

ClaimDesk connects to the writer endpoint.

## **3. Database Connection Using Kubernetes Secret**

Instead of storing database credentials directly in the application code, Kubernetes Secrets provide the connection details to the application.

Create a namespace:

```
kubectl create namespace claimdesk
```

Create the database secret:

```
read -rs -p "Enter DATABASE_URL: " DATABASE_URL
echo

printf '%s' "$DATABASE_URL" | \
kubectl create secret generic claimdesk-db-secret \
--from-file=DATABASE_URL=/dev/stdin \
-n claimdesk

unset DATABASE_URL
```

Database URL format:

```
postgresql://USERNAME:PASSWORD@RDS_ENDPOINT:5432/postgres?sslmode=require
```

Verify the secret:

```
kubectl get secrets -n claimdesk
```

The deployment uses `secretKeyRef` to access the database connection URL.

Database passwords and AWS credentials should not be committed to GitHub.

## **4. Docker Image and ECR**

Build the ClaimDesk Docker image:

```
docker build -t claimdesk:day5 ./claims-app
```

Configure the AWS region and registry:

```
REGION=$(aws configure get region)
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGISTRY=$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com
```

Create the ECR repository if it does not already exist:

```
aws ecr create-repository \
--repository-name dev/claimdesk \
--region "$REGION"
```

Authenticate Docker with ECR:

```
aws ecr get-login-password --region "$REGION" | \
docker login --username AWS --password-stdin "$REGISTRY"
```

Tag and push the image:

```
docker tag claimdesk:day5 "$REGISTRY/dev/claimdesk:day5"

docker push "$REGISTRY/dev/claimdesk:day5"
```

Verify the image:

```
aws ecr describe-images \
--repository-name dev/claimdesk \
--region "$REGION"
```

## **5. Kubernetes Application Deployment**

The Kubernetes configuration contains the following files:

| File                | Purpose                          |
| ------------------- | -------------------------------- |
| namespace.yaml      | Creates a separate namespace     |
| configmap.yaml      | Stores application configuration |
| deployment.yaml     | Manages ClaimDesk pods           |
| service.yaml        | Exposes the application          |
| hpa.yaml            | Configures automatic scaling     |
| network-policy.yaml | Controls network traffic         |

The deployment must reference the ECR image, database secret and appropriate ECR pull authentication.

Apply the manifests:

```
kubectl apply -f claims-app/k8s/namespace.yaml
kubectl apply -f claims-app/k8s/configmap.yaml
kubectl apply -f claims-app/k8s/deployment.yaml
kubectl apply -f claims-app/k8s/service.yaml
```

Verify the deployment:

```
kubectl get all -n claimdesk

kubectl rollout status deployment/claimdesk -n claimdesk

kubectl logs deployment/claimdesk -n claimdesk
```

Expected application logs:

```
INFO: Started server process [1]
INFO: Waiting for application startup.
INFO: Application startup complete.
INFO: Uvicorn running on http://0.0.0.0:8000
```

## **6. Metrics Server**

Metrics Server collects CPU and memory usage from Kubernetes nodes and pods. HPA uses these metrics to make scaling decisions.

Install Metrics Server if it is not already installed:

```
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

Verify Metrics Server:

```
kubectl get deployment metrics-server -n kube-system

kubectl top nodes

kubectl top pods -n claimdesk
```

## **7. Horizontal Pod Autoscaler (HPA)**

HPA automatically increases or decreases the number of application pods based on resource usage.

### **HPA configuration**

| Parameter                | Value       |
| ------------------------ | ----------- |
| Minimum replicas         | 2           |
| Maximum replicas         | 4           |
| CPU target               | 70%         |
| Scale-down stabilization | 300 seconds |

Apply the HPA:

```
kubectl apply -f claims-app/k8s/hpa.yaml
```

Verify the HPA:

```
kubectl get hpa -n claimdesk

kubectl describe hpa claimdesk-hpa -n claimdesk
```

### **Load testing**

Generate continuous requests to the application from an approved client and monitor the replicas.

```
kubectl get hpa -n claimdesk -w
```

```
kubectl get pods -n claimdesk -w
```

Expected behaviour:

- Initially, two application pods are running.
- When CPU utilization increases above 70%, HPA increases the replicas as needed, up to four.
- When the load decreases, HPA gradually reduces the replicas.

This helps maintain application availability and reduces unnecessary resource consumption.

## **8. Kubernetes NetworkPolicy**

NetworkPolicy controls which pods can communicate with other pods and external services.

It works like a firewall for Kubernetes pods and requires a compatible CNI plugin that supports NetworkPolicy enforcement.

### **Network policies**

| Policy         | Purpose                                          |
| -------------- | ------------------------------------------------ |
| Default deny   | Blocks unnecessary incoming and outgoing traffic |
| Allow ingress  | Allows approved clients to access ClaimDesk      |
| Allow DNS      | Allows domain name resolution                    |
| Allow database | Allows ClaimDesk to connect to PostgreSQL        |
| Client egress  | Allows approved client pods to access ClaimDesk  |

### **Network traffic rules**

| Source           | Destination | Port | Expected result |
| ---------------- | ----------- | ---- | --------------- |
| Approved client  | ClaimDesk   | 8000 | Allowed         |
| ClaimDesk        | PostgreSQL  | 5432 | Allowed         |
| ClaimDesk        | CoreDNS     | 53   | Allowed         |
| Unauthorized pod | PostgreSQL  | 5432 | Blocked         |
| ClaimDesk        | Internet    | 443  | Blocked         |

Apply the NetworkPolicy:

```
kubectl apply -f claims-app/k8s/network-policy.yaml
```

Verify the policies:

```
kubectl get networkpolicy -n claimdesk

kubectl describe networkpolicy -n claimdesk
```

Test database connectivity from the application:

```
kubectl exec deployment/claimdesk -n claimdesk -- \
python -c 'import os,socket; from urllib.parse import urlparse; socket.create_connection((urlparse(os.environ["DATABASE_URL"]).hostname,5432),timeout=5).close(); print("Connection successful")'
```

Expected output:

```
Connection successful
```

NetworkPolicy improves security by allowing only the communication required by the application.

## **9. Application Testing**

Access the ClaimDesk application using port forwarding:

```
kubectl port-forward svc/claimdesk 8080:80 -n claimdesk
```

Test the application endpoints:

```
curl http://localhost:8080/health

curl http://localhost:8080/ready

curl http://localhost:8080/info

curl http://localhost:8080/claims
```

Swagger UI:

```
http://localhost:8080/docs
```

Expected health output:

```
{
  "status": "ok"
}
```

### **Create a sample claim**

```
curl -X POST http://localhost:8080/claims \
-H "Content-Type: application/json" \
-d '{
  "policy_number": "POL-1001",
  "customer_name": "Test Customer",
  "claim_type": "motor",
  "amount": "45000.00",
  "description": "Vehicle damage"
}'
```

Retrieve claims:

```
curl http://localhost:8080/claims
```

Expected result: The newly created claim is stored in the managed PostgreSQL database and returned through the API.

## **10. Data Persistence and Self-Healing**

Test whether application data remains available after deleting the application pods.

```
kubectl get pods -n claimdesk

kubectl delete pods -l app=claimdesk -n claimdesk

kubectl get pods -n claimdesk -w
```

Kubernetes automatically creates replacement pods to maintain the desired replica count.

Restart port forwarding:

```
kubectl port-forward svc/claimdesk 8080:80 -n claimdesk
```

Check the claims again:

```
curl http://localhost:8080/claims
```

Expected result:

- Deleted pods are automatically recreated.
- New pods connect to the same managed database.
- Previously created claims remain available.
- Application pod deletion does not cause database data loss.

This demonstrates Kubernetes self-healing and external database persistence.

## **11. Database Scaling and High Availability**

| Concept                  | Explanation                                          |
| ------------------------ | ---------------------------------------------------- |
| Vertical scaling         | Increasing database CPU and memory                   |
| Read replica             | Distributes database read requests                   |
| Multi-AZ                 | Improves availability across availability zones      |
| Cross-region replication | Copies data to another AWS region                    |
| Failover                 | Switches to another database instance during failure |
| Backup                   | Helps recover lost or damaged data                   |

Using a managed database reduces the manual effort required for database maintenance, backups and availability.

## **12. Cleanup**

Remove temporary Kubernetes resources when they are no longer required.

```
kubectl delete hpa claimdesk-hpa -n claimdesk

kubectl delete networkpolicy --all -n claimdesk

kubectl delete deployment claimdesk -n claimdesk

kubectl delete svc claimdesk -n claimdesk

kubectl delete secret claimdesk-db-secret -n claimdesk
```

AWS resources to check after completing the task:

- RDS database instances and clusters.
- Database snapshots.
- EC2 instances.
- EBS volumes.
- ECR repositories.

Delete dedicated training resources that are no longer required to avoid unnecessary AWS charges. Preserve any resources needed for upcoming tasks.

## **13. Key Learnings**

- AWS RDS provides a managed database service.
- External databases provide persistence independently of application pods.
- Kubernetes Secrets help manage sensitive configuration.
- ECR stores and distributes Docker images.
- Metrics Server provides resource utilization metrics.
- HPA automatically scales application pods.
- NetworkPolicy restricts unnecessary network communication.
- Kubernetes automatically recreates failed or deleted pods.
- Multi-AZ deployment improves database availability.

## **14. Conclusion**

The Day 5 task focused on improving ClaimDesk by integrating a managed PostgreSQL database, automatic pod scaling, data persistence and network security. These concepts help build a more secure, scalable and reliable application architecture.

**Note:** I simplified your friend's notes, removed their AWS account ID, IP addresses, resource IDs, image digests and personal configuration details. I retained the main technical tasks and commands, but labelled unverified outputs as expected results rather than claiming you personally obtained them. The database and HPA settings are based on the reference notes.