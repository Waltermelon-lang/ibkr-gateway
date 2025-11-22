#!/bin/bash

# Script to export Docker image for external deployment

IMAGE_NAME="ibkr-gateway"
IMAGE_TAG="latest"
OUTPUT_FILE="ibkr-gateway-$(date +%Y%m%d-%H%M%S).tar"

echo "Building Docker image..."
docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .

if [ $? -eq 0 ]; then
    echo "Exporting Docker image to ${OUTPUT_FILE}..."
    docker save ${IMAGE_NAME}:${IMAGE_TAG} -o ${OUTPUT_FILE}
    
    if [ $? -eq 0 ]; then
        echo "✓ Image exported successfully: ${OUTPUT_FILE}"
        echo "To load on another machine: docker load -i ${OUTPUT_FILE}"
    else
        echo "✗ Failed to export image"
        exit 1
    fi
else
    echo "✗ Failed to build image"
    exit 1
fi

