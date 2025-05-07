# LAQ Pipeline App

This is a [Next.js](https://nextjs.org) application designed to facilitate the structured import, qualification, and validation of lake temperature data before uploading it to a central database.

The application uses a step-based interface with integrated validation state context to ensure data quality at each step of the pipeline. Built using the Next.js App Router with server and client components, it offers a user-friendly, modular interface for managing scientific data workflows.

---

## 🧭 Project Structure & Features

- **Modular Layout**: 
  Uses a central `RootLayout` component that provides a shared structure with a header, stepper, main content, and footer. It also includes a global `LayoutContext` to manage per-page validation state.

- **Stepper Navigation**:
  A visual stepper guides the user through each phase of the pipeline:
  1. Accueil (Welcome)
  2. Station Selection
  3. Campaign Details
  4. Importation
  5. Qualification
  6. Validation
  7. Synthesis (Report Generation)

- **Validation-Controlled Navigation**:
  Pagination buttons are dynamically enabled/disabled based on each page's validation state using `useLayout()` context.

- **PDF Report Generation**:
  Finalized data can be synthesized into a downloadable report via server-side rendering.

- **Context API**:
  Implements `LayoutContext` using React’s Context API to track and propagate page validity across components.

---

## 🚀 Getting Started

First, install the dependencies and start the development server:

```bash
npm install
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

## System Overview

This document outlines the architecture and data flow of a two-service web application composed of:

- **Frontend**: A `Next.js` application (referred to as the *template*) that provides a multi-step user interface.
- **Backend**: An `R Plumber` API (referred to as *R-api*) that handles data processing logic and exposes specific endpoints.

The frontend communicates with two PostgreSQL databases (`bd_plando` and `bd_thermie`) to fetch metadata and allows users to upload and process temperature data through interactions with the R-api. The application guides the user through several steps, from data selection to upload, qualification, and export.

The following diagrams illustrate:

1. **System Architecture** – showing the relationship between components and external services.

```
flowchart TD
    subgraph Client
        U[User via Browser] 
    end

    subgraph Frontend App 
        A1[Page 2: Station<br>→ Queries DBs 'bd_plando' + 'bd_thermie']
        A2[Page 3: Campagne<br>→ Filters dates + data producers]
        A3[Page 4: Import<br>→ Uploads .csv → POST /1/read_temperature_file]
        A4[Page 5: Qualification<br>→ POST /2/qualify_temperature_data]
        A5[Page 7: Synthese<br>→ Download qualified files + PDF]
    end

    subgraph Back-end Service
        B1[GET /echo]
        B2[POST /1/read_temperature_file]
        B3[POST /2/qualify_temperature_data]
        B4[Port 9000 on Server]
    end

    subgraph Databases
        DB1[(bd_plando)]
        DB2[(bd_thermie)]
    end

    U --> A1 
    A1 --> DB1
    A1 --> DB2
    A2 --> DB2
    A3 --> B2
    A4 --> B3
    A5 -->|Download| U
    B1 --> B4
    B2 --> B4
    B3 --> B4
```

![](https://docs.aix.inrae.fr/uploads/8ae4f875-7733-485a-b50a-c42ded49a327.png)

2. **User Flow & API Communication** – detailing the sequence of operations during user interactions and API requests.

```
sequenceDiagram
    participant User
    participant TemplateApp as Next.js App
    participant PlandoDB as bd_plando
    participant ThermieDB as bd_thermie
    participant RAPI as R-api (Plumber)

    User->>TemplateApp: Visits Page 2 (Station)
    TemplateApp->>PlandoDB: Fetch site data
    TemplateApp->>ThermieDB: Fetch station data

    User->>TemplateApp: Visits Page 3 (Campagne)
    TemplateApp->>ThermieDB: Query data producers + date filters

    User->>TemplateApp: Visits Page 4 (Import)
    loop For each uploaded file
        User->>TemplateApp: Uploads .csv file
        TemplateApp->>RAPI: POST /1/read_temperature_file (w/ metadata + file)
        RAPI-->>TemplateApp: Parsed data + Metadata
    end

    User->>TemplateApp: Proceeds to Page 5 (Qualification)
    loop For each uploaded file
        TemplateApp->>RAPI: POST /2/qualify_temperature_data
        RAPI-->>TemplateApp: Qualified data + anomalies
    end

    User->>TemplateApp: Visits Page 7 (Synthese)
    TemplateApp-->>User: Download Qualified Files + PDF Report
```

![](https://docs.aix.inrae.fr/uploads/826ed45a-1afc-4108-83d6-88304d9484df.png)

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [React Docs](https://reactjs.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Node.js fs module](https://nodejs.org/api/fs.html)

## Deployment

Deploy your app easily with [Vercel](https://vercel.com)  
Follow the official [Next.js deployment guide](https://nextjs.org/docs/app/building-your-application/deploying)

Make sure to define environment variables like `DEPOSIT_DIR` in your deployment settings.

## License

© 2025 **PÔLE ÉCLA (INRAE-OFB-USMB)**. All rights reserved.