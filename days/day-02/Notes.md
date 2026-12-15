# Deploying ClaimDesk on Kubernetes using AWS

## Introduction

ClaimDesk is an insurance claims management application built with a Python backend and a PostgreSQL database. In this task, the Docker image that was already pushed to Docker Hub was moved to AWS ECR and then deployed on an AWS EKS cluster using Kubernetes. The application was run with two replicas along with a PostgreSQL database, accessed through port forwarding, and verified by inserting and retrieving sample insurance claims. These notes explain the basic terms and then the working process step by step.

---

## 1. Basic Terms

- **ClaimDesk:** The insurance claims application (Python + PostgreSQL).
- **EC2:** A virtual machine on AWS where we run all the commands.
- **ECR:** An AWS service used to store Docker images.
- **EKS:** An AWS service that provides a managed Kubernetes cluster.
- **Docker Hub:** A general-purpose place to store Docker images.
- **Kubernetes:** A tool that runs and manages containers. It restarts failed containers and keeps the required number of copies running.
- **kubectl:** The command line tool used to talk to Kubernetes.

## 2. Kubernetes Terms

- **Cluster:** A group of machines managed by Kubernetes.
- **Node:** A machine in the cluster where pods run.
- **Pod:** The smallest unit in Kubernetes. It holds the container.
- **Deployment:** Manages pods and the desired state of the application.
- **ReplicaSet:** Keeps the required number of pods running.
- **Service:** Gives a fixed network address to pods, since pod IPs keep changing.
- **Namespace:** Separates our resources from other resources in the cluster.
- **ConfigMap:** Stores normal configuration settings.
- **Secret:** Stores sensitive data such as passwords.
- **Manifest:** The YAML file that defines Kubernetes resources.

```
Deployment -> ReplicaSet -> Pods -> Containers
```

---

## 3. Working Process

### Step 1: Connect to the EC2 instance

SSH is used to connect to the Ubuntu EC2 instance from the command prompt.

```bash
ssh -i "ec2-key.pem" ubuntu@YOUR_EC2_PUBLIC_DNS
sudo su
apt update
```

### Step 2: Install the required tools

Docker, AWS CLI, kubectl, Git and Python are needed on the instance.

```bash
apt install -y docker.io git curl unzip
```

AWS CLI and kubectl were installed using their standard installation commands.

### Step 3: Configure AWS CLI

AWS CLI lets us use AWS services from the terminal.

```bash
aws configure
aws sts get-caller-identity
```

The second command confirms which AWS account we are logged in to. AWS access keys and `.pem` files must never be pushed to GitHub.

### Step 4: Pull the image from Docker Hub

```bash
docker pull venkataarjun/claimdesk:day1
```

### Step 5: Push the image to AWS ECR

Log in to ECR, tag the image and push it.

```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 245177344794.dkr.ecr.us-east-1.amazonaws.com

docker tag claimdesk:v2 245177344794.dkr.ecr.us-east-1.amazonaws.com/dev/claimdesk:latest

docker push 245177344794.dkr.ecr.us-east-1.amazonaws.com/dev/claimdesk:latest

aws ecr list-images --repository-name dev/claimdesk --region us-east-1
```

Output: `Login Succeeded`. The push was successful and the `latest` tag is present in the repository. Tagging only gives the image another name; it does not rebuild it.

### Step 6: Connect to the EKS cluster

```bash
aws eks update-kubeconfig --region us-east-1 --name YOUR_CLUSTER_NAME
kubectl get nodes
```

The kubeconfig file (`~/.kube/config`) stores the details kubectl needs to reach the cluster. The output showed three worker nodes, all in `Ready` status.

### Step 7: Use the namespace

```bash
kubectl get namespaces
```

The namespace `arjun` was already available and `Active`. All commands use `-n arjun` to work inside it.

---

## 4. Kubernetes Configuration (YAML Files)

There are two ways to create resources. The imperative way uses direct commands. The declarative way uses YAML files applied with `kubectl apply -f`. ClaimDesk uses the declarative way because it needs several resources.

Three files are present in the `k8s/` folder:

| File | Purpose |
| ---- | ------- |
| `config.yaml` | ConfigMap and Secret (password and database URL) |
| `postgres.yaml` | PostgreSQL Deployment and Service |
| `app.yaml` | ClaimDesk Deployment and Service |

Common fields in a YAML file are `apiVersion`, `kind`, `metadata` and `spec`. Indentation is important in YAML.

### config.yaml

- The ConfigMap stores `APP_ENV: "dev"`.
- The Secret stores `POSTGRES_PASSWORD` and `DATABASE_URL`.

```
DATABASE_URL = postgresql://claims:PASSWORD@postgres:5432/claims
                            user    pass     host     port  database
```

The host `postgres` is the name of the PostgreSQL Service. The password must be the same in both places, and the real password must not be pushed to GitHub.

### postgres.yaml

- Uses the image `postgres:16-alpine` with 1 replica.
- The password is taken from the Secret.
- Storage is `emptyDir`, which is temporary and is deleted when the pod is deleted.
- A Service named `postgres` exposes port 5432.

### app.yaml

Two changes were made in this file:

- `replicas` was set to `2`.
- The image was changed to the ECR image address.

The container runs on port 8000 and the Service forwards port 80 to 8000. The environment values come from the ConfigMap and Secret. `ENABLE_CRASH_ENDPOINT` is set to `true` only for testing.

Two replicas give redundancy: if one pod fails, the other can still serve requests.

---

## 5. Deployment

The files are applied in this order, so that the configuration and database exist before the application starts.

```bash
kubectl apply -f k8s/config.yaml -n arjun
kubectl apply -f k8s/postgres.yaml -n arjun
kubectl apply -f k8s/app.yaml -n arjun
```

Output: the ConfigMap, Secret, postgres and claimdesk resources were all `created`.

All Services are of type ClusterIP, which means they are reachable only inside the cluster.

### Freeing pod capacity

Each worker node in this cluster allows a maximum of 4 pods, so the 3 nodes can hold 12 pods in total. To make room for the ClaimDesk pods, the earlier practice deployments were scaled down.

```bash
kubectl get nodes -o custom-columns='NAME:.metadata.name,MAX-PODS:.status.allocatable.pods'
kubectl scale deployment arjun --replicas=0 -n arjun
kubectl scale deployment arjun --replicas=0 -n default
```

Scaling to 0 removes the running pods but keeps the Deployment definition.

### Verification

```bash
kubectl get pods -n arjun -o wide
```

```
claimdesk-7d9685749-6mds5   1/1   Running   0
claimdesk-7d9685749-k58hf   1/1   Running   0
postgres-5b8785d7fd-mcsvh   1/1   Running   0
```

Both ClaimDesk pods are running on different worker nodes, along with the PostgreSQL pod.

---

## 6. Accessing the Application using Port Forwarding

Since the Service is ClusterIP, it cannot be reached directly from outside the cluster. Port forwarding creates a temporary link from a local port to the Service. It is meant for testing only.

**Terminal 1** (keep this running):

```bash
kubectl port-forward svc/claimdesk 8080:80 -n arjun
```

Output:

```
Forwarding from 127.0.0.1:8080 -> 8000
```

**Terminal 2** (a new SSH session to the same instance):

```bash
ssh -i "ec2-key.pem" ubuntu@YOUR_EC2_PUBLIC_DNS
sudo su
cd /home/ubuntu/fde/claims-app
```

---

## 7. Health Check

```bash
curl http://localhost:8080/health
```

Output:

```
{"status":"ok"}
```

---

## 8. Seeding the Database

Seeding means inserting sample data into the database. The script `seed.py` sends requests to the application, which stores the claims in PostgreSQL. It needs the `httpx` library, so a Python virtual environment is created first. A virtual environment keeps the installed libraries separate from the system Python.

```bash
apt install -y python3.12-venv
python3 -m venv /tmp/claimdesk-venv
source /tmp/claimdesk-venv/bin/activate
pip install httpx
python3 scripts/seed.py http://localhost:8080
```

Output:

```
created claim 1 Priya Nair
created claim 2 Arjun Mehta
created claim 3 Fatima Shaikh
created claim 4 Rahul Verma
```

---

## 9. Retrieving the Claims

```bash
curl -s http://localhost:8080/claims | python3 -m json.tool
```

| ID | Customer | Claim type | Amount |
| -- | -------- | ---------- | ------ |
| 1 | Priya Nair | Motor | Rs. 45,000 |
| 2 | Arjun Mehta | Health | Rs. 1,28,500 |
| 3 | Fatima Shaikh | Property | Rs. 76,000 |
| 4 | Rahul Verma | Travel | Rs. 18,200 |

The total amount is Rs. 2,67,700. This confirms that the application is connected to PostgreSQL and can store and read data.

---

## 10. Pod Failure Testing

Status: pending. Both experiments are yet to be performed, so no results are recorded. The expected behaviour below is only the theory.

### Application pod deletion

```bash
kubectl get pods -n arjun -o wide
kubectl delete pod <claimdesk-pod-name> -n arjun
kubectl get pods -n arjun -o wide -w
curl -s http://localhost:8080/claims | python3 -m json.tool
```

The `-w` flag watches the changes; press `Ctrl + C` to stop. If port forwarding stops, run it again.

- Expected: the ReplicaSet notices only one pod is left and creates a new one. The claims remain, because the database was not touched.
- Result: to be filled after the experiment.

### PostgreSQL pod deletion

```bash
kubectl delete pod <postgres-pod-name> -n arjun
kubectl get pods -n arjun -o wide -w
curl -s http://localhost:8080/claims | python3 -m json.tool
```

- Expected: Kubernetes creates a new PostgreSQL pod, but the data is lost because `emptyDir` storage is deleted along with the pod. The response should be an empty list `[]`. If a missing-table error appears, the database schema needs to be initialized again.
- Result: to be filled after the experiment.

To prevent data loss, persistent storage is used instead: PersistentVolume (PV), PersistentVolumeClaim (PVC) and Amazon EBS, along with regular backups.

---

## Conclusion

In this task, the ClaimDesk image was pulled from Docker Hub, pushed to AWS ECR and deployed on an AWS EKS cluster. PostgreSQL and two replicas of the application were run using ConfigMap, Secret, Deployment and Service files. The application was accessed through port forwarding, its health was checked, and four sample insurance claims were inserted and retrieved successfully. The task helped in understanding how Docker, AWS and Kubernetes work together to deploy and manage an application, and why application availability and data storage need to be handled separately. The pod failure experiments are yet to be completed and their results will be added to these notes.
