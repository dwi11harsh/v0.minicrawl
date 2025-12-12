# Firecrawl Self Build

## Crawl Algorithm Flow

The crawl process follows a depth-based breadth-first approach:

```mermaid
flowchart TD
    Start([Start]) --> Setup[Setup: Add Start URL<br/>Parse Sitemap]
    Setup --> DepthLoop{Process Each Depth<br/>0 to maxDepth}

    DepthLoop --> GetURLs[Get All URLs<br/>for Current Depth]
    GetURLs --> URLLoop{For Each URL}

    URLLoop --> Scrape[Scrape URL]
    Scrape --> Success{Success?}

    Success -->|Yes| SaveResult[Save to Results]
    SaveResult --> ExtractLinks[Extract Links<br/>Add to Next Depth]

    Success -->|No| SaveFailed[Save to Failed]

    ExtractLinks --> CheckLimit{Limit<br/>Reached?}
    SaveFailed --> CheckLimit

    CheckLimit -->|Yes| End([End])
    CheckLimit -->|No| NextURL{More URLs<br/>at this depth?}

    NextURL -->|Yes| URLLoop
    NextURL -->|No| NextDepth{More<br/>Depths?}

    NextDepth -->|Yes| DepthLoop
    NextDepth -->|No| End

    style Start fill:#90EE90
    style End fill:#FFB6C1
    style Scrape fill:#87CEEB
    style Success fill:#FFD700
    style SaveResult fill:#98FB98
    style SaveFailed fill:#FFA07A### How It Works
```

### Key Features

- **Depth-based Processing**: URLs are processed level by level (breadth-first)
- **Sitemap Integration**: Base URL's sitemap is parsed and added to depth 0
- **Duplicate Prevention**: Tracks visited URLs to avoid re-scraping
- **Domain Filtering**: Optionally filters links to same domain only
- **Limit Enforcement**: Stops when limit (visited + failed) is reached
- **Error Handling**: Failed scrapes are tracked separately in `failedUrls`
- **Link Extraction**: Extracts links from successfully scraped pages for next depth level

```

This diagram
```
