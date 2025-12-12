# Postman Collection for Firecrawl API

This directory contains Postman collections and environments for testing the Firecrawl API endpoints.

## Files

- **Firecrawl API Collection.postman_collection.json** - Main Postman collection with all API endpoints
- **Local Environment.postman_environment.json** - Environment configuration for local development

## Importing into Postman

### Option 1: Import Collection and Environment

1. Open Postman
2. Click **Import** button (top left)
3. Select both JSON files:
   - `Firecrawl API Collection.postman_collection.json`
   - `Local Environment.postman_environment.json`
4. Click **Import**

### Option 2: Drag and Drop

1. Open Postman
2. Drag and drop the collection file into Postman
3. Drag and drop the environment file into Postman

### Option 3: Direct File Open

1. Open Postman
2. File → Open
3. Select `Firecrawl API Collection.postman_collection.json`

## Setting Up the Environment

1. After importing, select the **Local Environment** from the environment dropdown (top right)
2. Update the `baseUrl` variable if your server runs on a different port:
   - Default: `http://localhost:3002`
   - Change to match your server configuration

## Collection Structure

The collection is organized into the following folders:

### 1. Health & Status

- **GET /health** - Check if the API server is running
- **GET /v1/ping** - Check if the v1 API is alive

### 2. Scrape

Endpoints for scraping single URLs with various options:

- Basic scrape (markdown only)
- HTML format
- Multiple formats (markdown, HTML, links)
- With screenshot
- Using Playwright engine
- Full options configuration

### 3. Crawl

Endpoints for crawling multiple URLs:

- Basic crawl
- Custom limit and depth
- Allow external links
- Ignore robots.txt
- With scraper options
- Full configuration

### 4. Crawl Status

Endpoints for checking crawl job status:

- Get crawl status (with job ID variable)
- Example with placeholder job ID

## Using the Collection

### Testing Scrape Endpoints

1. Navigate to **Scrape** folder
2. Select a request (e.g., "Scrape - Basic")
3. Update the `url` in the request body if needed
4. Click **Send**

### Testing Crawl Endpoints

1. Navigate to **Crawl** folder
2. Select a request (e.g., "Crawl - Basic")
3. Update the `url` and other parameters in the request body
4. Click **Send**
5. Copy the `id` from the response
6. Use this `id` in the **Crawl Status** endpoint to check progress

### Checking Crawl Status

1. After starting a crawl, copy the `id` from the response
2. Navigate to **Crawl Status** folder
3. Select "Get Crawl Status"
4. Update the `{{jobId}}` variable in the URL or set it in the environment
5. Click **Send** to check the job status

## Environment Variables

- **baseUrl**: Base URL for the API (default: `http://localhost:3002`)
- **jobId**: Job ID for checking crawl status (set automatically or manually)

## Request Examples

### Scrape Request

```json
{
  "url": "https://example.com",
  "formats": ["markdown"],
  "engine": "fetch",
  "screenshot": false
}
```

### Crawl Request

```json
{
  "url": "https://example.com",
  "limit": 15,
  "maxDepth": 3,
  "formats": ["markdown"],
  "onlySameDomain": true
}
```

## Response Status Codes

- **200**: Success
- **201**: Created (crawl job started)
- **202**: Accepted (crawl status check)
- **400**: Bad Request (validation error)
- **404**: Not Found (job not found)
- **408**: Request Timeout
- **500**: Internal Server Error

## Tips

1. **Save Responses**: Right-click on a request → Save Response → Save as Example
2. **Create Tests**: Use the test scripts in the "Get Crawl Status" request as a template
3. **Environment Switching**: Create additional environments for staging/production
4. **Collection Runner**: Use Postman's Collection Runner to test all endpoints sequentially

## Troubleshooting

- **Connection Refused**: Make sure your server is running on the port specified in `baseUrl`
- **404 on Crawl Status**: Ensure the job ID is valid and the job exists
- **Validation Errors**: Check that all required fields are present and URLs are properly formatted
