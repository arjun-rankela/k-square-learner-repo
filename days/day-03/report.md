# Day 3 Field Report: ClaimDesk's Server, Built from Code

## 1. Summary for Ramesh

I successfully created and rebuilt ClaimDesk's infrastructure using Terraform configuration files.

The EC2 instance, security group and S3 bucket were recreated from a fresh copy of the code.

Access to the application is restricted to the configured public IP address through the security group.

Terraform detected and corrected a manual security group change.

AWS startup logs confirmed that ClaimDesk was ready, although browser verification was blocked by Fortinet.

## 2. What I Did

### Job A: A Home for Claim Documents

**My plan line:**

The original creation plan was not recorded. The S3 bucket was successfully created and verified using Terraform state and the AWS CLI.

**Why it matters to Meridian:**

Claim documents can be stored separately from the application server. Replacing the server does not automatically delete documents stored in an independent S3 bucket.

### Job B: Somebody Left the Door Open

**What Terraform showed me:**

Terraform detected a manual security group change and corrected it.

```text
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
```

After correction:

```text
No changes. Your infrastructure matches the configuration.
```

**What I would ask before closing the door at a real client:**

I would ask why the rule was added, who approved it and whether removing it would affect any business operations. If sensitive customer data was exposed, I would treat it as an urgent security issue.

### Job C: The Handover Test

**How long the rebuild took:**

The exact Terraform rebuild time was not recorded. However, the server logs showed that ClaimDesk reported readiness approximately 81 seconds after boot.

**What came back, and what did not:**

The EC2 instance, security group, S3 bucket and application were recreated.

The server address and bucket name changed.

Previous application data would not automatically return because the database runs on the server. I could not verify the database contents because browser access was blocked.

### Job D: A Dangerous Plan

Changing the application environment from dev to demo produced:

```text
Plan: 1 to add, 0 to change, 1 to destroy.
```

Terraform proposed replacing the server because the startup script changed.

I did not apply the plan. I reverted the change and confirmed that no infrastructure changes were required.

## 3. One Risk I See

The database runs on the same server as the application. If Terraform replaces or destroys the server, claim data could be lost.

I would first check the database backup and recovery process. For a production environment, I would consider a separate managed database with regular backups.

## 4. How I Used AI

**The most useful question I asked:**

Why does Terraform replace an entire server when a small configuration value changes?

I learned that changing the startup script triggers server replacement because the configuration explicitly enables this behavior.

**One thing I verified in my terminal:**

AI explained that changing the application environment would trigger resource replacement. I verified this using terraform plan, which showed one resource to add and one to destroy.

## 5. One Problem I Hit

While verifying the rebuilt application in my browser, Fortinet blocked the URL because it was classified as an unrated website.

I checked the EC2 instance status and startup logs using the AWS CLI. Both status checks passed, and the logs confirmed that ClaimDesk was ready.

Browser verification remains pending due to the network restriction.
