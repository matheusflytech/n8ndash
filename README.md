# EAA Dashboard

Projeto Vite + React para exibir métricas e gráficos consumindo o endpoint do n8n.

## Variáveis de ambiente

- `VITE_SALES_API_URL` = `https://SEU_SUBDOMINIO.app.n8n.cloud/webhook/sales-json`

Se você usar token por querystring:
- `https://.../webhook/sales-json?token=SEU_TOKEN`

## Rodar local

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
