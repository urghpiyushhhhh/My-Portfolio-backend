import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from './models/Project.js';
import Experience from './models/Experience.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/portfolio_db';

const projects = [
  {
    title: 'Timestamp-Level DSA Lecture RAG Search Engine',
    category: 'AI & Generative AI',
    role: 'AI & Backend Developer',
    tags: ['Python', 'FastAPI', 'RAG', 'Qdrant', 'Groq', 'Sentence Transformers'],
    description: [
      'Built an end-to-end timestamp-level RAG search engine for 126 Hinglish/English DSA lectures (68.6 hours), generating 2,933 searchable transcript chunks using Faster-Whisper and Qdrant.',
      'Engineered hybrid vector search and re-ranking with a 3-layer hallucination guard, reducing indexing time by 97% (55 min to 1.6 min) and model footprint by 98% (4.35 GB to 87 MB).',
      'Developed a FastAPI web application with instant timestamp search, AI-powered grounded summaries, clickable video citations, rate limiting, and a CLI evaluation pipeline. Achieved 100% in-syllabus recall and off-topic refusal on test sets.'
    ],
    githubLink: 'https://github.com/urghpiyushhhhh/AI-Engineering-Journey/tree/main/week3/ytscraper',
    liveLink: ''
  },
  {
    title: 'CoZon',
    category: 'Full-Stack MERN',
    role: 'Full-Stack Developer',
    tags: ['ReactJS', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB'],
    description: [
      'Built a full-stack discovery platform using Node.js, Express, and MongoDB, developing 15+ RESTful endpoints for listings, user profiles, and chat management.',
      'Engineered a WebSocket chat system (ws) with JWT handshake authentication, enabling real-time direct messaging with <100ms latency.',
      'Implemented an advanced search engine with 8 dynamic filters (rent, location, furnishing, occupancy), indexing MongoDB queries to achieve sub-50ms retrieval speeds.'
    ],
    githubLink: 'https://github.com/urghpiyushhhhh/cozon',
    liveLink: ''
  }
];

const experiences = [
  {
    company: 'XEBIA — University Industry Program',
    role: 'Backend Developer Intern',
    duration: '06/2026 – 07/2026',
    location: '',
    points: [
      'Architected a 23-module MERN-stack University Dashboard to streamline academic and administrative operations.',
      'Led a 4-member development team in designing and implementing the core Course Management Module.',
      'Developed RESTful APIs, optimized MongoDB schemas, and integrated backend services with responsive React interfaces.',
      'Collaborated using Agile methodologies, managed Git workflows, conducted code reviews, and resolved development issues.'
    ]
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Seed: Connected to MongoDB.');

    // Clear existing data
    await Project.deleteMany({});
    console.log('Seed: Cleared Projects collection.');

    await Experience.deleteMany({});
    console.log('Seed: Cleared Experience collection.');

    // Insert new data
    await Project.insertMany(projects);
    console.log('Seed: Successfully seeded Projects data.');

    await Experience.insertMany(experiences);
    console.log('Seed: Successfully seeded Experience data.');

    console.log('Seed: Database seeding completed successfully.');
    await mongoose.disconnect();
    console.log('Seed: Disconnected from database.');
  } catch (error) {
    console.error('Seed: Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
