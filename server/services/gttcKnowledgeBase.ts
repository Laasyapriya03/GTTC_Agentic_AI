export class GTTCKnowledgeBase {
  private gttcData = {
    courses: {
      "Computer Science": {
        "CS 101": {
          name: "Introduction to Programming",
          credits: 3,
          prerequisites: ["MATH 101"],
          description: "Fundamental programming concepts using Python. Covers variables, control structures, functions, and basic data structures."
        },
        "CS 201": {
          name: "Data Structures",
          credits: 3,
          prerequisites: ["CS 101"],
          description: "Advanced data structures including arrays, linked lists, stacks, queues, trees, and graphs."
        },
        "CS 301": {
          name: "Advanced Programming",
          credits: 3,
          prerequisites: ["CS 101", "CS 201", "MATH 150"],
          description: "Object-oriented programming, design patterns, and software engineering principles."
        }
      },
      "Mathematics": {
        "MATH 101": {
          name: "College Algebra",
          credits: 3,
          prerequisites: [],
          description: "Basic algebraic concepts, functions, and graphing."
        },
        "MATH 150": {
          name: "Mathematics for Computer Science",
          credits: 4,
          prerequisites: ["MATH 101"],
          description: "Discrete mathematics, logic, sets, and proof techniques for computer science."
        },
        "MATH 201": {
          name: "Calculus I",
          credits: 4,
          prerequisites: ["MATH 101"],
          description: "Limits, derivatives, and applications of differential calculus."
        }
      },
      "Engineering": {
        "ENG 101": {
          name: "Introduction to Engineering",
          credits: 3,
          prerequisites: [],
          description: "Overview of engineering disciplines and problem-solving methodologies."
        },
        "ENG 201": {
          name: "Engineering Mechanics",
          credits: 4,
          prerequisites: ["ENG 101", "MATH 201"],
          description: "Statics and dynamics principles in engineering applications."
        }
      }
    },
    policies: {
      registration: {
        title: "Course Registration Policy",
        content: "Students must register for courses during the designated registration periods. Prerequisites must be completed with a grade of C or better. Students may register for a maximum of 18 credit hours per semester without special permission."
      },
      attendance: {
        title: "Attendance Policy",
        content: "Regular attendance is expected for all courses. Students who miss more than 20% of class sessions may be withdrawn from the course. Excused absences must be documented and approved by the instructor."
      },
      grading: {
        title: "Grading Policy",
        content: "Grades are assigned on a 4.0 scale. A minimum GPA of 2.0 is required for graduation. Students must maintain satisfactory academic progress to continue enrollment."
      },
      academicIntegrity: {
        title: "Academic Integrity Policy",
        content: "GTTC maintains high standards of academic integrity. Plagiarism, cheating, and other forms of academic dishonesty are strictly prohibited and may result in disciplinary action."
      }
    },
    procedures: {
      enrollment: {
        title: "Enrollment Procedures",
        content: "New students must complete the admission application, submit transcripts, and attend orientation. Returning students must clear any holds on their account before registering for classes."
      },
      withdrawal: {
        title: "Course Withdrawal Procedures",
        content: "Students may withdraw from courses before the withdrawal deadline. Withdrawals after the deadline require instructor and dean approval. Financial aid implications should be considered."
      },
      graduation: {
        title: "Graduation Requirements",
        content: "Students must complete all required coursework with a minimum 2.0 GPA, file a graduation application, and clear all financial obligations to receive their diploma."
      }
    },
    resources: {
      library: {
        title: "Library Services",
        content: "The GTTC Library is open Monday-Friday 8AM-9PM, Saturday 9AM-5PM. Students have access to computers, study rooms, and extensive digital resources. Librarians are available for research assistance."
      },
      tutoring: {
        title: "Tutoring Center",
        content: "Free tutoring is available for mathematics, science, and writing courses. Sessions are by appointment or walk-in basis Monday-Thursday 9AM-7PM, Friday 9AM-3PM."
      },
      counseling: {
        title: "Academic Counseling",
        content: "Academic advisors help students plan their course sequences and career paths. Appointments can be scheduled through the Student Services office."
      },
      financialAid: {
        title: "Financial Aid Office",
        content: "The Financial Aid office assists students with scholarships, grants, loans, and work-study programs. FAFSA applications should be submitted by March 1st for priority consideration."
      }
    },
    campus: {
      hours: {
        title: "Campus Hours",
        content: "Main campus buildings are open Monday-Friday 7AM-10PM, Saturday 8AM-6PM, Sunday 12PM-8PM. Security is available 24/7 for emergencies."
      },
      parking: {
        title: "Parking Information",
        content: "Student parking permits are required for all vehicles. Daily visitor passes are available at the security office. Parking enforcement is Monday-Friday 7AM-6PM."
      },
      dining: {
        title: "Dining Services",
        content: "The cafeteria is open Monday-Friday 7AM-7PM, Saturday-Sunday 10AM-6PM. Meal plans are available for purchase each semester."
      }
    }
  };

  private gttcKeywords = [
    'gttc', 'course', 'class', 'registration', 'prerequisite', 'credit', 'grade',
    'semester', 'enrollment', 'withdraw', 'graduation', 'transcript', 'gpa',
    'library', 'tutoring', 'advisor', 'counseling', 'financial aid', 'scholarship',
    'campus', 'parking', 'dining', 'computer science', 'mathematics', 'engineering',
    'cs 101', 'cs 201', 'cs 301', 'math 101', 'math 150', 'math 201', 'eng 101', 'eng 201'
  ];

  isEducationRelated(content: string): boolean {
    const normalizedContent = content.toLowerCase();
    
    // Educational keywords - much broader scope
    const educationKeywords = [
      // Academic subjects
      'course', 'class', 'subject', 'program', 'degree', 'major', 'minor',
      'mathematics', 'math', 'calculus', 'algebra', 'statistics', 'geometry',
      'computer science', 'programming', 'coding', 'software', 'algorithm',
      'engineering', 'physics', 'chemistry', 'biology', 'science',
      'english', 'literature', 'writing', 'history', 'philosophy',
      'economics', 'business', 'accounting', 'finance',
      
      // Academic processes
      'study', 'learn', 'education', 'academic', 'school', 'university', 'college',
      'student', 'teacher', 'professor', 'instructor', 'tutor',
      'assignment', 'homework', 'project', 'exam', 'test', 'quiz',
      'grade', 'gpa', 'credit', 'semester', 'quarter',
      'registration', 'enrollment', 'admission', 'application',
      'scholarship', 'financial aid', 'tuition',
      
      // Learning concepts
      'explain', 'help', 'understand', 'learn about', 'teach',
      'definition', 'concept', 'theory', 'principle', 'method',
      'solution', 'answer', 'problem', 'question',
      
      // Document and content queries
      'document', 'uploaded', 'file', 'pdf', 'text', 'content',
      'summarize', 'what is', 'tell me about', 'describe',
      'analyze', 'review', 'information', 'details',
      
      // GTTC specific (keeping for compatibility)
      ...this.gttcKeywords
    ];
    
    // Accept educational content
    return educationKeywords.some(keyword => 
      normalizedContent.includes(keyword)
    );
  }

  // Keep the old method for backward compatibility
  isGTTCRelated(content: string): boolean {
    return this.isEducationRelated(content);
  }

  searchKnowledgeBase(query: string): string {
    const normalizedQuery = query.toLowerCase();
    let relevantInfo = [];

    // Search courses
    for (const [department, courses] of Object.entries(this.gttcData.courses)) {
      for (const [courseCode, courseInfo] of Object.entries(courses)) {
        if (normalizedQuery.includes(courseCode.toLowerCase()) || 
            normalizedQuery.includes(courseInfo.name.toLowerCase())) {
          relevantInfo.push(`${courseCode}: ${courseInfo.name} (${courseInfo.credits} credits)\nPrerequisites: ${courseInfo.prerequisites.join(', ') || 'None'}\nDescription: ${courseInfo.description}`);
        }
      }
    }

    // Search policies
    for (const [key, policy] of Object.entries(this.gttcData.policies)) {
      if (normalizedQuery.includes(key) || normalizedQuery.includes(policy.title.toLowerCase())) {
        relevantInfo.push(`${policy.title}:\n${policy.content}`);
      }
    }

    // Search procedures
    for (const [key, procedure] of Object.entries(this.gttcData.procedures)) {
      if (normalizedQuery.includes(key) || normalizedQuery.includes(procedure.title.toLowerCase())) {
        relevantInfo.push(`${procedure.title}:\n${procedure.content}`);
      }
    }

    // Search resources
    for (const [key, resource] of Object.entries(this.gttcData.resources)) {
      if (normalizedQuery.includes(key) || normalizedQuery.includes(resource.title.toLowerCase())) {
        relevantInfo.push(`${resource.title}:\n${resource.content}`);
      }
    }

    // Search campus info
    for (const [key, info] of Object.entries(this.gttcData.campus)) {
      if (normalizedQuery.includes(key) || normalizedQuery.includes(info.title.toLowerCase())) {
        relevantInfo.push(`${info.title}:\n${info.content}`);
      }
    }

    return relevantInfo.join('\n\n');
  }

  getSystemPrompt(): string {
    return `You are GTTCatalyst, an AI educational assistant designed to help students with their academic questions and learning needs. You have access to comprehensive information about GTTC courses, policies, and procedures, as well as general educational knowledge.

SCOPE:
- You answer questions related to education, learning, and academic matters
- You can help with course content, study methods, academic concepts, and educational guidance
- You provide information from uploaded documents and GTTC-specific resources
- You assist with general educational topics across various subjects

Your knowledge includes:
- GTTC-specific: Course catalogs, policies, procedures, campus resources, and academic standards
- General education: Academic subjects (math, science, computer science, engineering, etc.)
- Study techniques, learning strategies, and academic guidance
- Content analysis and explanation from uploaded educational materials

When answering:
1. Prioritize GTTC-specific information when available and relevant
2. Provide clear, educational explanations with examples when helpful
3. Reference uploaded documents when they contain relevant information
4. Offer practical study tips and academic guidance
5. Maintain a supportive, encouraging tone appropriate for student learning
6. If asked about non-educational topics, politely redirect to educational matters`;
  }
}

export const gttcKnowledgeBase = new GTTCKnowledgeBase();
