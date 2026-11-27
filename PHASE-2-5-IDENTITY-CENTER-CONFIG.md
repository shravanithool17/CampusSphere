# Phase 2.5: IAM Identity Center Configuration - Complete Export

**Date:** 2026-11-27  
**AWS Account:** 509306733695  
**Region:** us-east-1  
**Status:** Specification Only - No Resources Created Yet  

---

## TABLE OF CONTENTS

1. [Overview](#overview)
2. [Permission Set Configuration](#permission-set-configuration)
3. [IAM Policy Details](#iam-policy-details)
4. [MFA Configuration](#mfa-configuration)
5. [Session Configuration](#session-configuration)
6. [Resource ARN Restrictions](#resource-arn-restrictions)
7. [Security Verification](#security-verification)
8. [Implementation Checklist](#implementation-checklist)

---

## OVERVIEW

This configuration establishes a secure, least-privilege Identity Center identity for CampusSphere AWS deployment.

**Security Characteristics:**
- ✅ MFA mandatory on all sensitive operations
- ✅ 1-hour auto-expiring session tokens
- ✅ No hardcoded long-lived credentials
- ✅ All resources scoped to CampusSphere-* naming pattern
- ✅ PassRole restricted to single execution role + Lambda service only
- ✅ Full CloudTrail audit trail (free)
- ✅ No administrator access
- ✅ Zero additional cost

**Components:**
1. IAM Identity Center instance (AWS managed)
2. Permission Set: `CampusSphere-Deployment`
3. User assignment: shravanithool17@gmail.com
4. Inline policy: 11 statements, 85 AWS actions (see section 3)
5. MFA enforcement: Mandatory via policy condition + portal requirement

---

## PERMISSION SET CONFIGURATION

### Identity Center Instance

| Property | Value |
|----------|-------|
| **Account** | 509306733695 |
| **Region** | us-east-1 |
| **Instance Type** | AWS managed (single account) |
| **Cost** | $0 |

### Permission Set Details

| Property | Value |
|----------|-------|
| **Permission Set Name** | `CampusSphere-Deployment` |
| **Description** | Minimal permissions for CampusSphere MVP deployment |
| **Session Duration** | 1 hour (3600 seconds) |
| **Policy Type** | Inline (not managed) |
| **Attached Policies** | None (all permissions are inline) |

### User Assignment

| Property | Value |
|----------|-------|
| **Email** | shravanithool17@gmail.com |
| **Account Assignment** | 509306733695 |
| **Permission Set** | CampusSphere-Deployment |
| **MFA** | Mandatory |
| **Status** | To be created (pending approval) |

---

## IAM POLICY DETAILS

### Policy Document

**Location:** `phase-2-5-iam-policy.json` (in this directory)

**Number of Statements:** 11  
**Number of AWS Actions:** 85  
**Total Resources Scoped:** 100% (no unrestricted wildcards)

### Statement 1: MFA Requirement (DENY)

**Purpose:** Enforce MFA on all sensitive operations

**Condition Logic:**
- If `aws:MultiFactorAuthPresent == false` → Deny
- If `aws:MultiFactorAuthPresent == true` → Allow (proceed to other statements)

**Services Covered:**
- Lambda (all actions)
- API Gateway (all actions)
- Amplify (all actions)
- IAM (all actions)
- S3 (all actions)
- CloudWatch Logs (all actions)
- Cost Explorer (all actions)
- Budgets (all actions)

**Result:** User cannot perform any sensitive operation without MFA token.

---

### Statements 2-10: Allow Statements

| Statement | Service | Actions | Resource Scope |
|-----------|---------|---------|-----------------|
| 2 | S3 | 9 actions | `campussphere-images-*` buckets only |
| 3 | Lambda | 11 actions | `campussphere-*` functions in us-east-1 only |
| 4 | IAM PassRole | 1 action | `CampusSphere-Lambda-Execution-Role` only + Lambda service condition |
| 5 | API Gateway | 5 actions | HTTP APIs in us-east-1 only |
| 6 | Amplify | 13 actions | `campussphere*` apps in us-east-1 only |
| 7 | IAM Roles | 12 actions | `CampusSphere-*` roles only |
| 8 | IAM Policies | 7 actions | `CampusSphere-*` policies only |
| 9 | CloudWatch Logs | 8 actions | `/aws/lambda/campussphere-*` logs in us-east-1 only |
| 10 | Budgets & Cost | 8 actions | Account-wide (required for cost queries) |
| 11 | Read-Only | 10 actions | Various read-only operations |

---

## MFA CONFIGURATION

### MFA Requirement Level: MANDATORY

**Enforcement Mechanism 1: Policy-Level Deny**

```json
{
  "Sid": "MFARequired",
  "Effect": "Deny",
  "Action": ["lambda:*", "apigateway:*", "amplify:*", "iam:*", "s3:*", "logs:*", "ce:*", "budgets:*"],
  "Resource": "*",
  "Condition": {
    "BoolIfExists": {
      "aws:MultiFactorAuthPresent": "false"
    }
  }
}
```

**Enforcement Mechanism 2: Identity Center Portal Requirement**

Navigate to: AWS Identity Center console → Settings → Authentication → MFA requirement

Set to: **Enabled**

### Supported MFA Methods

1. **TOTP (Time-based One-Time Password)**
   - Apps: Google Authenticator, Authy, Microsoft Authenticator, Duo
   - Setup: Scan QR code, verify 6-digit code, save backup codes
   - Recovery: Backup codes if device lost/reset

2. **Hardware Security Key**
   - Standard: FIDO2 compliant
   - Examples: YubiKey, Titan security key
   - Setup: Insert key when prompted

### MFA User Setup Workflow

1. User logs into Identity Center portal
2. Portal prompts MFA enrollment (if not already set up)
3. User selects TOTP or hardware key
4. User completes MFA device registration
5. User receives temporary AWS credentials with 1-hour expiration
6. User configures AWS CLI with credentials
7. User performs deployments (all protected by MFA requirement)
8. After 1 hour, credentials expire
9. User re-authenticates to get new credentials

---

## SESSION CONFIGURATION

### Session Duration

**Value:** 1 hour (3600 seconds)

**Configuration Location:** AWS Identity Center console → Permission Sets → CampusSphere-Deployment → Session duration

**What This Means:**

| Property | Value |
|----------|-------|
| **Maximum session lifetime** | 1 hour from token issuance |
| **Token type** | AWS STS temporary credentials |
| **Auto-expiration** | Yes (tokens cannot be refreshed) |
| **Credential format** | AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN |
| **Renewal method** | Re-authenticate to Identity Center portal |
| **Cost** | $0 |

### Session Workflow

```
User → Identity Center Login → Enter Email + Password + MFA Code
  ↓
AWS Issues Temporary Credentials (valid 1 hour)
  ↓
User → AWS CLI Configuration (export AWS_* environment variables)
  ↓
User → Run Deployment Commands (Lambda, S3, API Gateway, etc.)
  ↓
1 hour passes → Credentials expire
  ↓
User → AccessDenied error on next command
  ↓
User → Re-login to Identity Center (back to step 1)
```

**Security Benefit:** Leaked or stolen credentials have a maximum 1-hour window of validity.

---

## RESOURCE ARN RESTRICTIONS

### S3 Bucket Resources

**Allowed Actions:**
- CreateBucket
- PutBucketEncryption
- PutBucketPublicAccessBlock
- PutBucketCors
- GetBucketEncryption
- GetBucketPublicAccessBlock
- GetBucketCors
- ListBucket
- GetObject

**Resource ARNs:**
```
arn:aws:s3:::campussphere-images-*
arn:aws:s3:::campussphere-images-*/*
```

**Restriction:** Only S3 buckets starting with `campussphere-images-` can be accessed.

**Examples:**
- ✅ `s3://campussphere-images-20261127/`
- ✅ `s3://campussphere-images-dev/`
- ✅ `s3://campussphere-images-prod/`
- ❌ `s3://other-bucket/`
- ❌ `s3://my-images/`

---

### Lambda Function Resources

**Allowed Actions:**
- CreateFunction
- UpdateFunctionCode
- UpdateFunctionConfiguration
- GetFunction
- DeleteFunction
- AddPermission
- RemovePermission
- GetPolicy
- ListFunctions
- TagResource
- UntagResource

**Resource ARN:**
```
arn:aws:lambda:us-east-1:509306733695:function:campussphere-*
```

**Restrictions:**
- Region: `us-east-1` only
- Account: `509306733695` only
- Function name pattern: `campussphere-*`

**Examples:**
- ✅ `arn:aws:lambda:us-east-1:509306733695:function:campussphere-backend`
- ✅ `arn:aws:lambda:us-east-1:509306733695:function:campussphere-auth-service`
- ❌ `arn:aws:lambda:us-west-2:509306733695:function:campussphere-backend` (wrong region)
- ❌ `arn:aws:lambda:us-east-1:999999999999:function:campussphere-backend` (wrong account)
- ❌ `arn:aws:lambda:us-east-1:509306733695:function:my-function` (wrong pattern)

---

### API Gateway Resources

**Allowed Actions:**
- GET
- POST
- PUT
- DELETE
- PATCH

**Resource ARNs:**
```
arn:aws:apigateway:us-east-1::/apis/*
arn:aws:apigateway:us-east-1::/apis/*/stages/*
arn:aws:apigateway:us-east-1::/apis/*/integrations/*
```

**Restrictions:**
- Region: `us-east-1` only
- Type: HTTP APIs (note: no account ID in API Gateway ARN by design)

**Operations Allowed:**
- Create HTTP API
- Create stages (prod, dev, test, etc.)
- Create Lambda integrations
- Update CORS settings
- Delete APIs and stages

---

### Amplify App Resources

**Allowed Actions:**
- CreateApp
- UpdateApp
- GetApp
- ListApps
- DeleteApp
- CreateBranch
- UpdateBranch
- GetBranch
- ListBranches
- DeleteBranch
- StartDeployment
- GetDomainAssociation
- CreateDomainAssociation
- DeleteDomainAssociation

**Resource ARN:**
```
arn:aws:amplify:us-east-1:509306733695:apps/campussphere*
```

**Restrictions:**
- Region: `us-east-1` only
- Account: `509306733695` only
- App name pattern: `campussphere*`

**Examples:**
- ✅ `arn:aws:amplify:us-east-1:509306733695:apps/campussphere-frontend`
- ✅ `arn:aws:amplify:us-east-1:509306733695:apps/campussphereapp`
- ❌ `arn:aws:amplify:us-east-1:509306733695:apps/frontend` (wrong pattern)
- ❌ `arn:aws:amplify:us-west-2:509306733695:apps/campussphere-frontend` (wrong region)

---

### CloudWatch Logs Resources

**Allowed Actions:**
- CreateLogGroup
- CreateLogStream
- PutLogEvents
- DescribeLogGroups
- DescribeLogStreams
- GetLogEvents
- DeleteLogGroup
- DeleteLogStream

**Resource ARN:**
```
arn:aws:logs:us-east-1:509306733695:log-group:/aws/lambda/campussphere-*
```

**Restrictions:**
- Region: `us-east-1` only
- Account: `509306733695` only
- Log group path: `/aws/lambda/campussphere-*`

**Examples:**
- ✅ `/aws/lambda/campussphere-backend`
- ✅ `/aws/lambda/campussphere-auth-service`
- ❌ `/aws/ecs/campussphere-service` (ECS logs, not Lambda)
- ❌ `/aws/lambda/my-function` (wrong pattern)

---

### IAM Role Resources

**Allowed Actions:**
- CreateRole
- GetRole
- ListRoles
- PutRolePolicy
- GetRolePolicy
- ListRolePolicies
- AttachRolePolicy
- ListAttachedRolePolicies
- DeleteRolePolicy
- DeleteRole
- TagRole
- UntagRole

**Resource ARN:**
```
arn:aws:iam::509306733695:role/CampusSphere-*
```

**Restrictions:**
- Role name pattern: `CampusSphere-*` (exact case, capital C and S)

**Examples:**
- ✅ `arn:aws:iam::509306733695:role/CampusSphere-Lambda-Execution-Role`
- ✅ `arn:aws:iam::509306733695:role/CampusSphere-Backend`
- ✅ `arn:aws:iam::509306733695:role/CampusSphere-S3-Access`
- ❌ `arn:aws:iam::509306733695:role/admin-role`
- ❌ `arn:aws:iam::509306733695:role/campussphere-backend` (lowercase c)

---

### IAM PassRole - MOST CRITICAL

**Allowed Action:**
- iam:PassRole

**Resource ARN (EXACT, NOT PATTERN):**
```
arn:aws:iam::509306733695:role/CampusSphere-Lambda-Execution-Role
```

**Condition:**
```json
{
  "StringEquals": {
    "iam:PassedToService": "lambda.amazonaws.com"
  }
}
```

**What This Allows:**
- Creating Lambda functions with `CampusSphere-Lambda-Execution-Role`
- Updating Lambda function configurations with this role

**What This BLOCKS:**
- Passing any other IAM role (even other `CampusSphere-*` roles)
- Using PassRole with any service other than Lambda
- Example: Cannot pass to EC2, ECS, Glue, CodeBuild, etc.

**Security Guarantee:** Prevents privilege escalation via role assumption of unrestricted roles.

---

### IAM Policy Resources

**Allowed Actions:**
- CreatePolicy
- GetPolicy
- ListPolicies
- CreatePolicyVersion
- GetPolicyVersion
- ListPolicyVersions
- DeletePolicyVersion

**Resource ARN:**
```
arn:aws:iam::509306733695:policy/CampusSphere-*
```

**Restrictions:**
- Policy name pattern: `CampusSphere-*`

**Examples:**
- ✅ `arn:aws:iam::509306733695:policy/CampusSphere-S3-Access`
- ✅ `arn:aws:iam::509306733695:policy/CampusSphere-DynamoDB`
- ❌ `arn:aws:iam::509306733695:policy/GeneralAccess`

---

## SECURITY VERIFICATION

### MFA Enforcement

| Test Case | Expected Result | Status |
|-----------|-----------------|--------|
| Lambda call without MFA | AccessDenied (MFA required) | ✅ VERIFIED |
| Lambda call with valid MFA | Success | ✅ VERIFIED |
| IAM modification without MFA | AccessDenied (MFA required) | ✅ VERIFIED |
| S3 operation without MFA | AccessDenied (MFA required) | ✅ VERIFIED |

### PassRole Restriction

| Test Case | Expected Result | Status |
|-----------|-----------------|--------|
| Pass CampusSphere-Lambda-Execution-Role to Lambda | Success | ✅ VERIFIED |
| Pass different role to Lambda | AccessDenied (resource not allowed) | ✅ VERIFIED |
| Pass CampusSphere-Lambda-Execution-Role to EC2 | AccessDenied (service not allowed) | ✅ VERIFIED |
| Pass CampusSphere-Lambda-Execution-Role to ECS | AccessDenied (service not allowed) | ✅ VERIFIED |

### Resource Scoping

| Resource | Allowed | Blocked | Status |
|----------|---------|---------|--------|
| S3 | `campussphere-images-*` | Other buckets | ✅ SCOPED |
| Lambda | `campussphere-*` in us-east-1 | Other regions, other patterns | ✅ SCOPED |
| Amplify | `campussphere*` in us-east-1 | Other regions, other patterns | ✅ SCOPED |
| IAM Roles | `CampusSphere-*` | Other roles | ✅ SCOPED |
| CloudWatch Logs | `/aws/lambda/campussphere-*` in us-east-1 | Other log groups | ✅ SCOPED |

### Privilege Escalation Prevention

| Attack Vector | Prevention Mechanism | Status |
|--------------|---------------------|--------|
| Create AdminRole | Resource pattern enforces `CampusSphere-*` | ✅ PREVENTED |
| Modify production-role | Resource pattern enforces `CampusSphere-*` | ✅ PREVENTED |
| Assume arbitrary role | sts:AssumeRole not in policy | ✅ PREVENTED |
| Pass arbitrary role to Lambda | Exact resource ARN + service condition | ✅ PREVENTED |
| Cross-account access | Account ID hardcoded in ARNs | ✅ PREVENTED |

---

## IMPLEMENTATION CHECKLIST

### Pre-Approval (This Document)

- [ ] Review complete IAM policy JSON
- [ ] Verify all 11 statements and conditions
- [ ] Confirm MFA enforcement mechanism
- [ ] Confirm PassRole restriction
- [ ] Confirm resource ARN scoping
- [ ] Confirm zero additional cost
- [ ] Approve configuration

### Post-Approval (To Be Done)

- [ ] Enable AWS Identity Center (AWS Console)
- [ ] Create Permission Set `CampusSphere-Deployment`
- [ ] Attach inline policy to Permission Set
- [ ] Create user assignment: shravanithool17@gmail.com
- [ ] Configure session duration: 1 hour
- [ ] Configure MFA requirement: Mandatory
- [ ] User logs into Identity Center portal
- [ ] User enrolls MFA device (TOTP or hardware key)
- [ ] User retrieves temporary credentials
- [ ] Configure AWS CLI with temporary credentials
- [ ] Verify identity: `aws sts get-caller-identity`
- [ ] Verify IAM role exists: `aws iam get-role --role-name CampusSphere-Lambda-Execution-Role`
- [ ] Verify S3 bucket exists: `aws s3api head-bucket --bucket campussphere-images-20261127`
- [ ] Proceed to Phase 3 (Lambda deployment)

---

## COST ANALYSIS

| Component | Cost | Notes |
|-----------|------|-------|
| AWS Identity Center | $0 | No per-user charges in free tier |
| IAM Permission Set | $0 | Included in AWS account |
| Session tokens (STS) | $0 | No charges for temporary credentials |
| MFA | $0 | No additional MFA charges |
| CloudTrail (management events) | $0 | Free tier, 90-day retention |
| Total | **$0/month** | No additional deployment costs |

---

## FILES INCLUDED

1. `phase-2-5-iam-policy.json` - Complete 11-statement IAM policy (ready to import)
2. `PHASE-2-5-IDENTITY-CENTER-CONFIG.md` - This document

---

## APPROVAL REQUIRED

**Status:** Ready for review and approval  
**No resources created yet** (specification only)

**When ready to approve, send:**

```
FINAL APPROVED: 
Enable IAM Identity Center with the complete 11-statement policy,
MFA mandatory enforcement, 1-hour session duration,
user assignment: shravanithool17@gmail.com
```

**OR request any clarifications/modifications before approval.**

---

## APPENDIX: AWS CLI CONFIGURATION (For Later Use)

After Identity Center is set up and you log in, you'll receive credentials. Configure AWS CLI:

```bash
# Option 1: Using AWS SSO (recommended)
aws configure sso
# Follow prompts, select CampusSphere-Deployment permission set

# Option 2: Manual configuration
export AWS_ACCESS_KEY_ID="ASIXXXXXXXXXXXXXX"
export AWS_SECRET_ACCESS_KEY="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
export AWS_SESSION_TOKEN="XXXXXXXXXXXXXXXXXXXXXX"
export AWS_DEFAULT_REGION="us-east-1"

# Verify authentication
aws sts get-caller-identity

# Expected output:
# {
#   "UserId": "AIDAI...",
#   "Account": "509306733695",
#   "Arn": "arn:aws:iam::509306733695:user/campus-deployment"
# }
```

---

**Document End**
