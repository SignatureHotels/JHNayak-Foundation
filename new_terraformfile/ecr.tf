resource "aws_ecr_repository" "EquitiesFirstBackend" {
  name                 = "equitiesfirst/eq-backend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_repository" "EquitiesFirstFrontend" {
  name                 = "equitiesfirst/eq-frontend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}