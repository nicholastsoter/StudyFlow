import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return d;
}

async function main() {
  await prisma.task.deleteMany();
  await prisma.aIAnalysis.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.course.deleteMany();

  const engLit = await prisma.course.create({
    data: { name: "Introduction to American Literature", courseCode: "ENGL 201" },
  });
  const cs = await prisma.course.create({
    data: { name: "Data Structures and Algorithms", courseCode: "CS 220" },
  });
  const bio = await prisma.course.create({
    data: { name: "General Biology II", courseCode: "BIOL 152" },
  });
  const psych = await prisma.course.create({
    data: { name: "Introduction to Cognitive Psychology", courseCode: "PSYC 210" },
  });

  await prisma.assignment.create({
    data: {
      courseId: engLit.id,
      name: "Reading: The Great Gatsby, Chapters 1-4",
      description:
        "Read Chapters 1 through 4 of The Great Gatsby (pp. 1-95 in the class edition). Come to Thursday's seminar prepared to discuss: (1) how Fitzgerald establishes Nick Carraway as narrator, (2) the significance of the green light at the end of Chapter 1, and (3) your first impressions of Gatsby as introduced in Chapter 3. No written response is required, but bring the book and be ready to cite specific passages.",
      dueDate: daysFromNow(3),
      pointsPossible: 0,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: engLit.id,
      name: "Essay 2: Symbolism and the American Dream",
      description:
        "Write a 5-7 page critical essay (double-spaced, 12pt Times New Roman, MLA format) analyzing how a symbol of your choosing from The Great Gatsby (e.g., the green light, the Valley of Ashes, Dr. T.J. Eckleburg's eyes) illuminates the novel's treatment of the American Dream. Your essay must include a clear thesis, engage with at least 3 secondary sources from the library database, and use proper MLA in-text citations and a Works Cited page. Submit as a PDF through the course portal. Late essays are penalized 5% per day.",
      dueDate: daysFromNow(12),
      pointsPossible: 100,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: cs.id,
      name: "Problem Set 4: Binary Search Trees",
      description:
        "Complete problems 1-8 in the PS4 packet covering binary search tree operations. Problems 1-4 require you to hand-trace insertion, deletion, and rebalancing operations on given trees and submit your work as scanned/photographed pages. Problems 5-8 ask you to analyze the time complexity of BST operations under different tree shapes (balanced vs. degenerate) and justify your answers with Big-O notation. Show all work; answers without justification receive partial credit only. Submit via Gradescope.",
      dueDate: daysFromNow(7),
      pointsPossible: 50,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: cs.id,
      name: "Programming Assignment 3: Implement a Priority Queue",
      description:
        "Implement a binary min-heap-based priority queue in Java (skeleton code provided in PA3.zip on the course site). Your implementation must support insert(), extractMin(), and decreaseKey() in O(log n) time, and peek() in O(1) time. You are required to write JUnit tests covering at least: empty queue behavior, single-element behavior, duplicate priorities, and a stress test with 10,000 random insertions/extractions. Submit your PriorityQueue.java, your test file, and a short README describing your design decisions via the course autograder. The autograder will run your tests plus 10 hidden test cases worth 60% of the grade.",
      dueDate: daysFromNow(10),
      pointsPossible: 75,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: bio.id,
      name: "Lab Report: Enzyme Kinetics (Catalase Activity)",
      description:
        "Write a full lab report on last week's catalase enzyme kinetics experiment, following the standard lab report format (Introduction, Materials & Methods, Results, Discussion, Conclusion). Your Results section must include the data table from lab, a properly labeled graph of reaction rate vs. hydrogen peroxide concentration (generated in Excel or GraphPad), and calculated Km and Vmax values using the Michaelis-Menten equation. Discussion should address sources of error and compare your Vmax to the class average posted on the LMS. Report should be 4-6 pages including figures, submitted as a single PDF.",
      dueDate: daysFromNow(6),
      pointsPossible: 60,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: bio.id,
      name: "Midterm 2 Study Guide Completion",
      description:
        "Midterm 2 covers Chapters 8-12 (cellular respiration, photosynthesis, cell signaling, the cell cycle, and Mendelian genetics). Complete the study guide posted on the LMS, which includes practice multiple-choice questions, diagram labeling (electron transport chain, Calvin cycle, mitosis/meiosis phases), and short-answer practice problems on dihybrid crosses. The study guide itself is not collected for a grade, but the midterm will draw heavily from its format. Office hours for Q&A are Tuesday and Wednesday this week.",
      dueDate: daysFromNow(9),
      pointsPossible: 0,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: psych.id,
      name: "Discussion Post: Working Memory Models",
      description:
        "In the course discussion forum, post a response (250-400 words) comparing Baddeley's multi-component model of working memory to Cowan's embedded-processes model. Your post should identify at least one strength and one limitation of each model, and reference at least one study from this week's assigned readings (Baddeley, 2000; Cowan, 1999). Then reply substantively to at least two classmates' posts by Friday at 11:59pm. Posts that merely restate the readings without original analysis will receive reduced credit.",
      dueDate: daysFromNow(4),
      pointsPossible: 20,
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: psych.id,
      name: "Research Proposal Project: Cognitive Bias Study",
      description:
        "In groups of 3-4, design an original (not-to-be-conducted) research proposal investigating a cognitive bias of your choosing (e.g., anchoring, confirmation bias, availability heuristic). Your proposal (10-12 pages, APA 7th edition format) must include: an introduction with literature review (minimum 8 peer-reviewed sources), a clearly stated hypothesis, a detailed proposed methodology including participant recruitment and sampling, planned statistical analysis, and a discussion of ethical considerations requiring IRB approval. This is a multi-week project; a 1-page group proposal outline is due at the two-week mark for instructor feedback before the final submission. Submit via Turnitin.",
      dueDate: daysFromNow(21),
      pointsPossible: 150,
    },
  });

  const count = await prisma.assignment.count();
  console.log(`Seeded 4 courses and ${count} assignments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
