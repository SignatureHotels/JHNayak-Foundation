resource "aws_ecr_repository" "JHNayakBackend" {
  name                 = "jhnayakfundation/backend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_ecr_repository" "JHNayakFrontend" {
  name                 = "jhnayakfundation/frontend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}