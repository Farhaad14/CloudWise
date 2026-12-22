# ☁️ CloudWise

### Smart Cloud Planning, Simplified.

CloudWise is an intelligent cloud planning and cost estimation platform that helps developers, businesses, and organisations make informed cloud infrastructure decisions.

From choosing the right cloud service model to estimating monthly expenses and simulating elastic scaling, CloudWise brings cloud planning into one simple and interactive platform.

**Plan Smarter. Scale Better. Spend Wisely.**

---

## ✨ Overview

Choosing the right cloud infrastructure can be challenging. Different service models, deployment options, pricing structures, and workload requirements make it difficult to balance performance and cost.

CloudWise simplifies this process through workload analysis, cloud recommendations, cost comparisons, and scaling simulations.

Users can describe their application in simple English, receive an automatically populated workload form using Google Gemini, explore cloud recommendations, and analyse estimated infrastructure costs before making deployment decisions.

---

## 🚀 Features

### 1. AI Workload Assistant

Describe your application in everyday English and let Gemini understand its requirements.

- Automatically extracts workload details.
- Populates the existing workload form.
- Identifies missing information.
- Allows users to review and edit extracted values.
- Uses structured JSON responses.

### 2. Cloud Advisor

Get recommendations based on your application's requirements.

- Analyses application type and workload.
- Considers operating system control requirements.
- Evaluates data location restrictions.
- Recommends suitable cloud service and deployment models.
- Provides explanations for recommendations.

**Service Models**

- Infrastructure as a Service (IaaS)
- Platform as a Service (PaaS)
- Software as a Service (SaaS)

**Deployment Models**

- Public Cloud
- Private Cloud
- Hybrid Cloud
- Community Cloud

### 3. Cloud Cost Estimator

Compare estimated monthly expenses across five hosting options.

| Hosting Model  | Description                                     |
| -------------- | ----------------------------------------------- |
| On-Demand IaaS | Pay for virtual machine usage                   |
| Reserved IaaS  | Discounted infrastructure with fixed commitment |
| PaaS           | Managed application platform                    |
| SaaS           | Ready-to-use software subscription              |
| On-Premise     | Self-managed physical infrastructure            |

Includes:

- Monthly cost breakdown.
- Compute and service costs.
- Storage and data transfer expenses.
- Side-by-side cost comparison.
- Lowest-cost option identification.

### 4. Elasticity Simulator

Understand how infrastructure requirements change with workload demand.

- Simulates 24 hours of traffic.
- Compares fixed and elastic provisioning.
- Calculates instances required per hour.
- Models scale-up delays.
- Identifies potential SLA breaches.
- Calculates infrastructure savings.
- Measures over-provisioning waste.

### 5. Saved Scenarios

Save and revisit workload analyses.

- Store workload configurations and analysis results.
- Generate unique shareable scenario URLs.
- View previously saved scenarios.
- Compare two scenarios side by side.
- Delete saved scenarios.

### 6. PDF Report Export

Generate downloadable reports containing:

- Workload information.
- Cloud recommendations.
- Monthly cost comparison.
- Elasticity analysis.
- Infrastructure cost breakdown.

---

## 🏗️ Architecture

CloudWise follows a layered architecture separating the user interface, application logic, data storage, and deployment infrastructure.

| Layer          | Technology         | Responsibility                       |
| -------------- | ------------------ | ------------------------------------ |
| Frontend       | Next.js, React     | User interface and interactions      |
| Styling        | Tailwind CSS       | Responsive interface                 |
| Backend        | Next.js API Routes | Server-side processing               |
| Database       | Neon PostgreSQL    | Persistent scenario storage          |
| AI Integration | Google Gemini API  | Natural language workload extraction |
| Charts         | Recharts           | Cost and scaling visualisations      |
| Deployment     | Vercel             | Application hosting                  |

### Architecture Diagram

![CloudWise Architecture](public/images/architecture.png)

---

## 🧮 Cloud Pricing Model

CloudWise uses the pricing assumptions provided in the ABES Cloud Computing Hackathon problem statement.

### Infrastructure Pricing

| Resource               |            Rate |
| ---------------------- | --------------: |
| Small VM               |         ₹4/hour |
| Medium VM              |         ₹8/hour |
| Large VM               |        ₹16/hour |
| PaaS Instance          |         ₹6/hour |
| SaaS Subscription      | ₹150/user/month |
| Reserved IaaS Discount |             40% |
| Storage                |     ₹2/GB/month |
| Data Transfer Out      |           ₹5/GB |

### Instance Capacity

| Instance      |            Capacity |
| ------------- | ------------------: |
| Small VM      | 100 requests/second |
| Medium VM     | 200 requests/second |
| Large VM      | 400 requests/second |
| PaaS Instance | 150 requests/second |

### Calculation Assumptions

- Target utilisation: 70%.
- Minimum instances: 1.
- Scale-up delay: 1 hour.
- Monthly duration: 720 hours.
- Month length: 30 days.

Required instances are calculated using:

\[
N = \max\left(1,\left\lceil\frac{R}{C \times 0.70}\right\rceil\right)
\]

Where:

- `R` = Incoming requests per second.
- `C` = Capacity of one instance.
- `N` = Required number of instances.

Reserved IaaS receives a 40% discount and is charged for all 720 hours.

On-premise infrastructure assumptions:

- Initial server purchase: ₹2,40,000.
- Amortisation period: 36 months.
- Monthly power and maintenance: ₹3,000 per server.

All estimates follow the supplied hackathon rate card and are intended for comparison and educational purposes, not as live cloud-provider quotations.

---

## 🛠️ Technology Stack

| Category        | Technology        |
| --------------- | ----------------- |
| Framework       | Next.js           |
| UI Library      | React             |
| Language        | JavaScript        |
| Styling         | Tailwind CSS      |
| Database        | Neon PostgreSQL   |
| AI              | Google Gemini API |
| Charts          | Recharts          |
| Icons           | Lucide React      |
| Deployment      | Vercel            |
| Version Control | Git & GitHub      |

---

## ⚙️ Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git
- Neon PostgreSQL account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd cloudwise
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
DATABASE_URL=your_neon_database_url

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_flash_model

ROLL_NO=your_full_roll_number
GIT_COMMIT=development
```

Never commit `.env.local` or expose API keys in frontend code.

### 4. Configure the Database

Create a Neon PostgreSQL project and obtain its connection string.

Run the SQL schema provided in the project against your Neon database using the Neon SQL Editor.

### 5. Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000

### 6. Build for Production

```bash
npm run build
npm start
```

---

## 🔌 API Endpoints

CloudWise uses Next.js API Routes for server-side functionality.

| Method | Endpoint                 | Purpose                               |
| ------ | ------------------------ | ------------------------------------- |
| GET    | `/health`                | Deployment health check               |
| POST   | `/api/estimate`          | Calculate workload costs              |
| POST   | `/api/ai/parse-workload` | Extract workload details using Gemini |
| GET    | `/api/scenarios`         | Retrieve saved scenarios              |
| POST   | `/api/scenarios`         | Save a new scenario                   |
| GET    | `/api/scenarios/[id]`    | Retrieve a specific scenario          |
| DELETE | `/api/scenarios/[id]`    | Delete a saved scenario               |
| POST   | `/api/scenarios/compare` | Compare two scenarios                 |

### Health Check

The health endpoint returns deployment information.

Example response:

```json
{
  "roll_no": "YOUR_FULL_ROLL_NUMBER",
  "problem": 2,
  "commit": "development"
}
```

---

## ☁️ Deployment

CloudWise is designed to run using free-tier cloud services.

| Service              | Platform          |
| -------------------- | ----------------- |
| Frontend and Backend | Vercel            |
| Database             | Neon PostgreSQL   |
| AI Processing        | Google Gemini API |

### Deployment Steps

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Deploy the application.
5. Verify the `/health` endpoint.
6. Test the deployed application and database connectivity.

Free-tier availability and usage limits are subject to the respective providers' current policies.

---

## 📈 Scalability Considerations

CloudWise uses a stateless backend architecture, allowing individual requests to be processed independently.

Potential scalability improvements include:

- Database connection pooling.
- Database indexing and query optimisation.
- API rate limiting.
- Caching frequently requested information.
- Efficient serverless function execution.
- Monitoring database and API usage.
- Handling Gemini API rate limits.

Actual capacity depends on deployment configuration, database limits, API quotas, and workload characteristics. Production-scale concurrency should be verified through load testing.

---

## 🔐 Security Considerations

- API keys are stored in environment variables.
- Gemini requests are handled through server-side API routes.
- Database operations are performed on the backend.
- User inputs are validated before processing.
- Parameterised database queries are used to reduce SQL injection risks.

---

## 🎯 Project Information

| Detail            | Information                                   |
| ----------------- | --------------------------------------------- |
| Project           | CloudWise                                     |
| Tagline           | Smart Cloud Planning, Simplified              |
| Hackathon         | ABES Cloud Computing Hackathon 2026           |
| Problem Statement | Problem 2                                     |
| Subject           | Fundamental Cloud Computing                   |
| Project Type      | Cloud Planning and Cost Optimisation Platform |

---

## 🏗️ Architecture

CloudWise follows a layered architecture separating the frontend, backend, database, AI integration and deployment infrastructure.

<div align="center">
  <img src="public/CloudWise Architecture Blueprint.png" alt="CloudWise System Architecture" width="100%">
  <p><i>CloudWise - System Architecture Diagram</i></p>
</div>

## 🔗 Important Links

- **Live Application:** [Add deployed URL](#)
- **GitHub Repository:** [Add repository URL](#)
- **Demo Video:** [Add video URL](#)

---

## 👨‍💻 Acknowledgement

Built as an individual project for the ABES Cloud Computing Hackathon 2026.

CloudWise demonstrates practical applications of cloud computing concepts, infrastructure cost estimation, elasticity, serverless architecture, database integration, and AI-assisted workload analysis.

**CloudWise — Plan Smarter. Scale Better. Spend Wisely.**
