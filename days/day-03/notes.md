# Day 3 – Terraform Practical Implementation

## 1. Terraform and Infrastructure as Code

Terraform is an Infrastructure as Code (IaC) tool that allows us to create, manage and delete cloud infrastructure using configuration files instead of manually creating resources in the AWS console.

## 2. Terraform Commands

| Command | Purpose |
|---|---|
| terraform init | Initializes Terraform and downloads providers |
| terraform validate | Checks configuration validity |
| terraform plan | Shows proposed infrastructure changes |
| terraform apply | Creates or modifies infrastructure |
| terraform destroy | Deletes managed infrastructure |
| terraform state list | Lists resources tracked by Terraform |
| terraform output | Displays output values |

## 3. Configuration Files

| File | Purpose |
|---|---|
| main.tf | Defines the EC2 instance and security group |
| variables.tf | Defines input variables |
| outputs.tf | Displays resource information |
| storage.tf | Defines the S3 bucket |
| start-app.sh | Installs and starts ClaimDesk |
| terraform.tfvars | Stores input values |
| terraform.tfstate | Tracks managed infrastructure |
| .terraform.lock.hcl | Records provider versions and checksums |

## 4. Initial ClaimDesk Deployment

I cloned the Day 3 repository and configured Terraform to deploy ClaimDesk in the Mumbai region (ap-south-1).

Resources created:

- EC2 t3.micro instance
- Security group allowing HTTP traffic on port 80 from my configured IP address

Terraform automatically selected an Ubuntu AMI and used a startup script to install Docker, build the application image and start the database and application.

Actual output:

```text
Plan: 2 to add, 0 to change, 0 to destroy.
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

## 5. Job A – S3 Bucket Creation

I created a storage.tf file to provision a private S3 bucket for claim documents.

The bucket stores documents independently of the EC2 instance. Terraform uses a unique suffix because S3 bucket names must be globally unique.

I verified the bucket using:

```bash
terraform state list
terraform output -raw documents_bucket
aws s3 ls
```

The bucket was successfully created and tracked by Terraform.

## 6. Job B – Infrastructure Drift

Infrastructure drift occurs when the actual infrastructure differs from the configuration defined in Terraform.

I manually modified the security group to temporarily allow public HTTP access in the lab environment.

Terraform detected the difference and corrected it using terraform apply.

Actual output:

```text
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
```

After correction:

```text
No changes. Your infrastructure matches the configuration.
```

This demonstrated how Terraform can detect and correct manual infrastructure changes.

## 7. Job C – Destroy and Rebuild

I destroyed the existing ClaimDesk infrastructure.

Actual output:

```text
Destroy complete! Resources: 3 destroyed.
```

I cloned a fresh copy of the repository into the handover folder, copied storage.tf, configured the input values and rebuilt the infrastructure.

The EC2 instance, security group and S3 bucket were recreated successfully.

The EC2 system and instance status checks passed.

The startup logs confirmed:

```text
ClaimDesk step 1 of 4: install Docker and Git
ClaimDesk step 2 of 4: get the code and build the image
ClaimDesk step 3 of 4: start the database
ClaimDesk step 4 of 4: start the app
ClaimDesk is ready
```

The application reported readiness approximately 81 seconds after server boot.

Browser verification was blocked by Fortinet, so the database response could not be verified.

The main learning is that Terraform rebuilds infrastructure, but it does not restore application data without backups or separate persistent storage.

## 8. Job D – Dangerous Terraform Plan

I changed the application environment from dev to demo.

Terraform generated the following plan:

```text
Plan: 1 to add, 0 to change, 1 to destroy.
```

The change affected the startup script, so Terraform proposed replacing the EC2 instance.

I did not apply the plan because replacing the server could cause data loss.

I reverted the configuration and verified:

```text
No changes. Your infrastructure matches the configuration.
```

## 9. Key Learnings

- Infrastructure can be created and rebuilt using code.
- Terraform state tracks managed resources.
- Security groups control network access.
- S3 provides storage independent of the server.
- Terraform detects infrastructure drift.
- Small configuration changes can trigger resource replacement.
- Infrastructure as Code is not a replacement for data backups.
- Terraform plans must be reviewed before applying changes.
- Sensitive configuration and state files should not be committed to GitHub.
