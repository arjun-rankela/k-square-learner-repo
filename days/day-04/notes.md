# Day 4 – Kubernetes Application Lifecycle Management

## 1. Objective

The objective of this assignment was to understand how Kubernetes manages an application's lifecycle by performing version updates, rollbacks, manual scaling and self-healing using the ClaimDesk application.

We implemented the entire assignment on AWS EC2.

## 2. Kubernetes Cluster Setup

We created two Ubuntu EC2 instances.

| Instance | Role | Instance type |
|---|---|---|
| kmaster | Control plane | t3.medium |
| kworker | Worker node | t3.medium |

We installed containerd, kubeadm, kubelet and kubectl on both machines.

We initialized the Kubernetes cluster using:

```bash
sudo kubeadm init --apiserver-advertise-address=$(hostname -I | awk '{print $1}') --pod-network-cidr=10.244.0.0/16
```

We configured kubectl, installed Flannel for Pod networking and joined the worker node using the kubeadm join command.

We verified the cluster:

```bash
kubectl get nodes
kubectl get pods -A
```

Both nodes were in Ready status.

We also removed the control plane taint to allow application Pods to run on both machines.

```bash
kubectl taint node kmaster node-role.kubernetes.io/control-plane:NoSchedule-
```

## 3. Build and Publish Docker Image v1

We cloned our GitHub repository and built the original ClaimDesk application.

```bash
git clone https://github.com/arjun-rankela/k-square-learner-repo.git
cd k-square-learner-repo/claims-app
sudo docker build -t venkataarjun/claimdesk:v1 .
```

We created a Docker network and ran PostgreSQL and ClaimDesk containers on the same network.

```bash
sudo docker network create claimdesk-net
sudo docker ps
```

We tested the application using the health, readiness, GET and POST endpoints.

The original claim description was:

```text
Car Damaged in a Road Accident
```

We published the image to Docker Hub.

```bash
sudo docker login -u venkataarjun
sudo docker push venkataarjun/claimdesk:v1
```

## 4. Modify and Publish Docker Image v2

We modified the GET /claims endpoint in app/main.py to return claim descriptions in lowercase.

```python
@app.get("/claims", response_model=list[Claim])
def list_claims(limit: int = 50):
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM claims ORDER BY id DESC LIMIT %s",
            (limit,)
        ).fetchall()

    for row in rows:
        row["description"] = row["description"].lower()

    return rows
```

The lower() method converts the description to lowercase only in the API response. It does not modify the original database records.

We built the second image:

```bash
sudo docker build -t venkataarjun/claimdesk:v2 .
sudo docker images
```

We stopped the v1 application container and started v2 using the same PostgreSQL database.

We verified the response:

```bash
curl -s http://localhost:8000/claims | python3 -m json.tool
```

Output description:

```text
car damaged in a road accident
```

We verified that the database still contained the original mixed-case descriptions.

```bash
sudo docker exec claimdesk-db psql -U postgres -d claimdesk -c "SELECT id, description FROM claims;"
```

We pushed v2 to Docker Hub.

```bash
sudo docker push venkataarjun/claimdesk:v2
sudo docker logout
```

Both versions were successfully published.

## 5. Deploy PostgreSQL on Kubernetes

We created a postgres.yaml file containing a Secret, Deployment and ClusterIP Service.

| Resource | Purpose |
|---|---|
| Secret | Provides database credentials |
| Deployment | Manages the PostgreSQL Pod |
| ClusterIP Service | Provides internal database connectivity |

```bash
kubectl apply -f postgres.yaml
kubectl get pods,svc,secret
kubectl rollout status deployment/postgres
```

We verified database readiness:

```bash
kubectl exec deployment/postgres -- pg_isready -U postgres -d claimdesk
```

Output:

```text
/var/run/postgresql:5432 - accepting connections
```

The database was successfully deployed.

## 6. Deploy ClaimDesk v1

We created a Kubernetes Secret named claimdesk-secret containing the DATABASE_URL.

We deployed ClaimDesk with two replicas.

```bash
kubectl create deploy claimdeploy --image=venkataarjun/claimdesk:v1 --replicas=2
```

We injected the database connection details from the Secret.

```bash
kubectl set env deployment/claimdeploy --from=secret/claimdesk-secret
```

We also configured health probes and a rolling update strategy.

| Configuration | Purpose |
|---|---|
| Readiness probe (/ready) | Checks whether the application is ready to receive requests |
| Liveness probe (/health) | Checks whether the application is running |
| maxSurge: 1 | Allows one additional Pod during an update |
| maxUnavailable: 0 | Avoids intentionally reducing available replicas during an update |

```bash
kubectl rollout status deployment/claimdeploy
kubectl get deploy
kubectl get pods -o wide
```

Result:

```text
NAME          READY   UP-TO-DATE   AVAILABLE
claimdeploy   2/2     2            2
postgres      1/1     1            1
```

## 7. Expose ClaimDesk Using NodePort

We created claim-service.yaml to expose the application.

| Parameter | Value |
|---|---|
| Service name | claim-service |
| Service type | NodePort |
| Service port | 80 |
| Target port | 8000 |
| NodePort | 30080 |

```bash
kubectl apply -f claim-service.yaml
kubectl get svc
kubectl get endpointslices -l kubernetes.io/service-name=claim-service
```

The Service connected to both ClaimDesk Pods.

We used the following application URL from the management terminal:

```text
http://172.31.32.239:30080
```

## 8. Test GET and POST Endpoints

We created a claim using the POST endpoint.

```bash
curl -i -X POST http://172.31.32.239:30080/claims \
  -H "Content-Type: application/json" \
  -d '{
    "policy_number": "MM-POL-10234",
    "customer_name": "Priya Nair",
    "claim_type": "motor",
    "amount": "45000.00",
    "description": "Car Damaged in a Road Accident"
  }'
```

The response status was 201 Created.

We retrieved the claim using GET.

```bash
curl -s http://172.31.32.239:30080/claims | python3 -m json.tool
```

Output:

```json
[
    {
        "policy_number": "MM-POL-10234",
        "customer_name": "Priya Nair",
        "claim_type": "motor",
        "amount": "45000.00",
        "description": "Car Damaged in a Road Accident",
        "id": 1,
        "status": "submitted"
    }
]
```

## 9. Rolling Update (v1 to v2)

A rolling update gradually replaces old application Pods with new Pods.

```bash
kubectl set image deployment/claimdeploy claimdesk=venkataarjun/claimdesk:v2
kubectl rollout status deployment/claimdeploy
kubectl get pods -o wide
kubectl get rs
```

We verified the updated image:

```bash
kubectl get deployment claimdeploy -o=jsonpath='{.spec.template.spec.containers[0].image}'
```

We tested the GET endpoint again.

```bash
curl -s http://172.31.32.239:30080/claims | python3 -m json.tool
```

The description changed to:

```text
car damaged in a road accident
```

The claim ID remained 1, and the existing PostgreSQL database was unchanged.

The rolling update completed successfully.

## 10. Rollback (v2 to v1)

A rollback restores a previous deployment configuration when a new version has problems.

```bash
kubectl rollout undo deployment/claimdeploy
kubectl rollout status deployment/claimdeploy
kubectl get rs
kubectl rollout history deployment/claimdeploy
```

We verified the GET response.

```bash
curl -s http://172.31.32.239:30080/claims | python3 -m json.tool
```

The original description was restored:

```text
Car Damaged in a Road Accident
```

| Operation | Version | Description |
|---|---|---|
| Initial deployment | v1 | Mixed case |
| Rolling update | v2 | Lowercase |
| Rollback | v1 | Mixed case |

The claim ID and database records remained unchanged throughout the process.

## 11. Manual Scaling

Manual scaling changes the number of application replicas based on requirements.

### Scale up from 2 to 5 replicas

```bash
kubectl scale deployment claimdeploy --replicas=5
kubectl rollout status deployment/claimdeploy
kubectl get deploy claimdeploy
kubectl get pods -l app=claimdeploy -o wide
```

Result: 5/5 replicas Ready.

### Scale down from 5 to 1 replica

```bash
kubectl scale deployment claimdeploy --replicas=1
kubectl rollout status deployment/claimdeploy
kubectl get deploy claimdeploy
```

Result: 1/1 replica Ready.

The application remained accessible during our verification checks, and the existing claim was preserved.

## 12. Self-Healing – Pod Deletion

Self-healing is Kubernetes' ability to automatically recover from application failures.

We scaled the deployment to three replicas.

```bash
kubectl scale deployment claimdeploy --replicas=3
kubectl rollout status deployment/claimdeploy
kubectl get pods -l app=claimdeploy -o wide
```

We manually deleted one application Pod.

```bash
kubectl delete pod claimdeploy-5b9bcdf958-jz84w
```

We observed the replacement Pod.

```bash
kubectl get pods -l app=claimdeploy -w
```

| Parameter | Before | After |
|---|---|---|
| Pod name suffix | jz84w | nvqvr |
| Pod IP | 10.244.0.8 | 10.244.0.10 |
| Desired replicas | 3 | 3 |
| Available replicas | 3 | 3 |

The ReplicaSet automatically created a replacement Pod to maintain the desired replica count.

The application health and existing claim were verified successfully.

## 13. Self-Healing – Container Crash

We tested what happens when an application container crashes instead of deleting the entire Pod.

The application provides a demo endpoint called /admin/crash, which intentionally terminates the application process.

We temporarily changed the Service to ClusterIP to remove external NodePort exposure.

```bash
kubectl patch svc claim-service -p '{"spec":{"type":"ClusterIP"}}'
```

We enabled the crash endpoint.

```bash
kubectl set env deployment/claimdeploy ENABLE_CRASH_ENDPOINT=true
kubectl rollout status deployment/claimdeploy
```

We selected an application Pod.

```bash
POD=$(kubectl get pods -l app=claimdeploy -o jsonpath='{.items[0].metadata.name}')
```

We intentionally crashed the application container.

```bash
kubectl exec "$POD" -- python -c "import urllib.request; urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8000/admin/crash', method='POST'))"
```

We observed the container recovery.

```bash
kubectl get pod "$POD" -w
kubectl describe pod "$POD"
kubectl logs "$POD" --previous
```

The kubelet events showed that the container was created and started twice within the same Pod, confirming automatic recovery.

We verified application health and existing claim data after recovery.

Finally, we disabled the crash endpoint and restored the NodePort Service.

```bash
kubectl set env deployment/claimdeploy ENABLE_CRASH_ENDPOINT-
kubectl rollout status deployment/claimdeploy
kubectl apply -f claim-service.yaml
```

## 14. Pod Deletion vs Container Crash

| Parameter | Pod deletion | Container crash |
|---|---|---|
| Recovery managed by | ReplicaSet | Kubelet |
| Pod name | Changes | Remains the same |
| Pod IP | May change | Normally remains the same |
| Restart count | New Pod starts at zero | Increases |
| Recovery | New Pod created | Container restarted |

## 15. Important Kubernetes Concepts

| Concept | Explanation |
|---|---|
| Deployment | Manages application replicas and updates |
| ReplicaSet | Maintains the desired number of Pods |
| Service | Provides stable network access to changing Pods |
| Secret | Stores sensitive configuration such as database credentials |
| Rolling update | Gradually replaces old application Pods |
| Rollback | Restores a previous deployment revision |
| Scaling | Increases or decreases application replicas |
| Self-healing | Automatically recovers failed Pods or containers |
| Flannel | Provides networking between Kubernetes Pods |
| Kubelet | Manages containers and Pods on each node |

## 16. Key Observations

- Updating an application image does not require replacing the database.
- Kubernetes Services provide stable access even when Pod names and IP addresses change.
- Rolling updates and rollbacks allow application versions to be managed efficiently.
- Multiple replicas improve application availability.
- Kubernetes automatically recreates deleted Pods and restarts failed containers.
- Existing claim data survived application updates, rollbacks, scaling and application failures.
- PostgreSQL did not use a PersistentVolume in this exercise. Therefore, data survival during database Pod replacement is not guaranteed.
- Kubernetes Secrets should not be committed to GitHub with actual credentials.

## 17. Final Result

All practical tasks were successfully implemented using AWS EC2, Docker and Kubernetes.

We built and published two application versions, deployed ClaimDesk with PostgreSQL, performed rolling updates, rollbacks, manual scaling and tested Kubernetes self-healing.

The existing claim data was preserved throughout the application lifecycle operations.
