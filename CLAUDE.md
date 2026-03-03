# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository houses **"Curated Coordinates" (The Aesthetic Atlas)**, a highly visual digital travel journal featuring interactive map exploration, magazine-style editorial city guides, and structured data-driven hotel evaluations.

## Key Commands

### Application Development
- `npm run dev` - Start the Next.js development server
- `npm run build` - Build the Next.js application for production
- `npm run lint` - Run ESLint checks
- `npm run start` - Start the production server

### Running Tests (Claude Code Utilities)
- `node tests/run-all.js` - Run all test scripts
- `node tests/lib/utils.test.js` - Run a specific utility test file

**Important Environment Note:** The project relies on Tailwind CSS v4's native compiler (`@tailwindcss/oxide`). To successfully run `npm run build`, you **MUST** use Node.js v20 or v22. The local environment is occasionally on Node v18, which will cause the build to fail.

## Architecture & Tech Stack

The application uses a decoupled Jamstack architecture focused on high aesthetics and performance.

### Frontend
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS v4 & Framer Motion (for editorial-style transitions and animations)
- **Data Visualization:** `visx` (Airbnb's low-level D3 primitives for custom radar charts in the Hotel Scorecards)
- **Maps:** Mapbox GL JS with `react-map-gl` (for customized, interactive web maps with geographic zooming and clustering)

### Backend & CMS
- **Headless CMS:** Sanity.io (Configured in `sanity.config.ts` and `sanity.cli.ts`)
- **Sanity Client:** Located in `src/sanity/client.ts` to fetch content via GROQ.
- **Media Optimization:** Next.js `next/image` combined with Sanity Image Pipeline and Mux for videos.

## Project Structure

- `/src/` - The core application source code (Next.js components, app routing).
- `/src/sanity/schemas/` - Defines the CMS structured data models (`Destination`, `Place`, `HotelScorecard`, `Collection`).
- `/.agents/` & `/contexts/` - Claude Code subagent configurations (planner, architect, code-reviewer, etc.) and system contexts.
- `/docs/` - Product vision and architectural planning documents (`product_envision.md`, `architecture.md`).
- `/.env.local` - Environment configurations (requires Mapbox and Sanity API tokens).

## Development Guidelines

- **File Modifications:** Prefer editing existing files to creating new ones to prevent file bloat. Use the `Write` tool sparingly compared to the `Edit` tool.
- **Agent Usage:** Use specialized subagents like `planner` for multi-step feature implementation, `architect` for system design, and `tdd-guide` for implementing tests before code.
- **Style Standards:** The project emphasizes a highly curated aesthetic ("The Aesthetic Atlas"); new UI components should lean into minimalist design, large imagery, and strict typography via Tailwind.
