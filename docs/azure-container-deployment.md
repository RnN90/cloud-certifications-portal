# Azure Container Deployment

## Build local

```bash
docker build -t cloud-certifications-portal:local .
```

## Execução local

```bash
docker run --rm -p 8080:8080 --name cloud-certifications-portal cloud-certifications-portal:local
```

A aplicação estará disponível em:

- http://localhost:8080/
- http://localhost:8080/health

## Azure Container Registry

Exemplo genérico:

```bash
RESOURCE_GROUP=<resource-group>
LOCATION=<region>
ACR_NAME=<acr-name>
IMAGE_NAME=cloud-certifications-portal
IMAGE_TAG=<version>
```

```bash
az acr create --resource-group "$RESOURCE_GROUP" --name "$ACR_NAME" --sku Basic --admin-enabled false
az acr login --name "$ACR_NAME"
docker build -t "$ACR_NAME.azurecr.io/$IMAGE_NAME:$IMAGE_TAG" .
docker push "$ACR_NAME.azurecr.io/$IMAGE_NAME:$IMAGE_TAG"
```

## Azure App Service Linux

```bash
az appservice plan create --name <plan-name> --resource-group "$RESOURCE_GROUP" --sku B1 --is-linux
az webapp create --resource-group "$RESOURCE_GROUP" --plan <plan-name> --name <app-name> --deployment-container-image-name "$ACR_NAME.azurecr.io/$IMAGE_NAME:$IMAGE_TAG"
```

Configure as seguintes variáveis de aplicação:

```bash
az webapp config appsettings set --resource-group "$RESOURCE_GROUP" --name <app-name> --settings WEBSITES_PORT=8080 PORT=8080
```

Configure o health check para:

```text
/health
```

## Autenticação com ACR

Para Web Apps com identidade gerenciada, é recomendável:

1. habilitar managed identity no Web App;
2. conceder a permissão AcrPull no ACR;
3. configurar o Web App para usar a imagem do ACR sem armazenar credenciais no repositório.
