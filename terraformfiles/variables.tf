variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "cluster_name" {
  description = "EKS Cluster name for tagging"
  type        = string
  default     = "EquitiesFirstARGUS" 
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "List of public subnet CIDRs"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
}

variable "private_subnet_cidrs" {
  description = "List of private subnet CIDRs"
  type        = list(string)
  default     = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
}

variable "availability_zones" {
  description = "List of availability zones"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "vpc_name" {
  description = "Name tag for the VPC and its resources"
  type        = string
  default     = "eqfirsteks-vpc"
}

variable "cluster_iam_role_arn" {
  type        = string
  description = "IAM role ARN for EKS cluster control plane"
  default     = "arn:aws:iam::724134393175:role/cluster-role-eqfirst"
}

variable "cluster_iam_role_name" {
  type        = string
  description = "IAM role name for EKS cluster control plane"
  default     = "cluster-role-eqfirst"
}

variable "worker_iam_role_arn" {
  type        = string
  description = "IAM role ARN for EKS worker nodes"
  default     = "arn:aws:iam::724134393175:role/worker-node-role-eqfirst"
}

/*
variable "public_subnet_ids" {
  description = "List of public subnet IDs List of private subnet IDs where worker nodes will run"
  type        = list(string)
}

variable "private_subnet_ids" {
  description = "List of private subnet IDs"
  type        = list(string)
}
*/

variable "instance_types" {
  type        = list(string)
  default     = ["t3.medium"]
}

variable "node_desired_capacity" {
  type    = number
  default = 2
}

variable "node_min_capacity" {
  type    = number
  default = 1
}

variable "node_max_capacity" {
  type    = number
  default = 3
}