# Aura Concierge

Aura Concierge is a sophisticated demo application designed to simulate the Mastercard Agent Pay experience, powered by an "MTN Trust Center." This application showcases a streamlined financial transaction system, visualizing the intricate steps involved in policy checks and atomic settlement using a chat-based interface.

## Purpose

This project serves as a proof-of-concept or demonstration tool to illustrate how agent-initiated payments can be securely processed and visualized through a multi-layered trust framework. It highlights key financial compliance and security mechanisms in a transparent and interactive manner.

## Features

*   **Interactive Chat Interface:** Users can initiate simulated financial transactions (e.g., hotel bookings) through a natural language chat.
*   **Mastercard "MTN Rails" Simulation:** Demonstrates the behind-the-scenes processing of transactions via a mock Mastercard Transaction Network (MTN).
*   **MTN Trust Center Visualization:** A real-time, step-by-step visualizer that displays the transaction's journey through:
    *   **Know Your Agent (KYA):** Verification of agent identity and Trusted Execution Environment (TEE) signatures.
    *   **Policy Engine:** Checks against predefined spending limits and allowed merchant categories.
    *   **Velocity Check (Circuit Breaker):** Analyzes transaction velocity to detect and prevent fraudulent activities.
    *   **Atomic Settlement:** Simulation of locking JPM funds, minting TCBM (Tokenized Cash on Blockchain - Mastercard), and subsequent burning for atomic settlement.
*   **Real-time Transaction Logs:** Provides detailed logs for each step of the MTN processing, offering transparency and debugging insights.
*   **Developer Mode:** A toggle to reveal the "VP Technical View" (MTN Trust Center) for deeper understanding of the underlying processes.

## Technology Stack

*   **Frontend:**
    *   [React](https://react.dev/): A JavaScript library for building user interfaces.
    *   [TypeScript](https://www.typescriptlang.org/): A strongly typed superset of JavaScript that compiles to plain JavaScript.
    *   [Vite](https://vitejs.dev/): A fast build tool that provides a leaner and faster development experience for modern web projects.
    *   [Tailwind CSS](https://tailwindcss.com/): A utility-first CSS framework for rapidly building custom designs.
    *   [Lucide React](https://lucide.dev/): A collection of beautiful and customizable open-source icons.
*   **Deployment:**
    *   [GitHub Pages](https://pages.github.com/): Used for hosting the static web application.

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Hitchiker-V/aura-concierge.git
    cd aura-concierge
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be accessible at `http://localhost:5173/` (or another port if 5173 is in use).

4.  **Build for production:**
    ```bash
    npm run build
    ```
    This will generate optimized static assets in the `dist` directory.

5.  **Deploy to GitHub Pages:**
    ```bash
    npm run deploy
    ```
    This command will build the application and deploy it to your GitHub Pages URL, as configured in `package.json`.

## Usage

Interact with Aura Concierge by typing commands into the chat interface. Try phrases such as:

*   `Book a hotel for $850` (to see a successful transaction)
*   `Buy crypto` (to observe a policy violation)
*   `Book a dining experience` (another successful transaction)

Toggle the "Dev Mode" switch to view the real-time "MTN Trust Center" visualization and transaction logs.