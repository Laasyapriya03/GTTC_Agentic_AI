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

  isGTTCRelated(content: string): boolean {
    const normalizedContent = content.toLowerCase();
    
    // Check for GTTC keywords
    const hasGTTCKeywords = this.gttcKeywords.some(keyword => 
      normalizedContent.includes(keyword)
    );
    
    // Check for document-related questions
    const documentKeywords = [
      'document', 'uploaded', 'file', 'pdf', 'text', 'content',
      'explain', 'summarize', 'what is', 'tell me about', 'describe',
      'analyze', 'review', 'information', 'details', 'about this'
    ];
    
    const isDocumentQuery = documentKeywords.some(keyword => 
      normalizedContent.includes(keyword)
    );
    
    // Accept if it has GTTC keywords OR if it's asking about documents
    // (since documents are uploaded to enhance GTTC knowledge base)
    return hasGTTCKeywords || isDocumentQuery;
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
    return `You are GTTCatalyst, an AI assistant specialized in helping GTTC (Generic Technical Training College) students. You have access to comprehensive information about GTTC courses, policies, procedures, and campus resources.

IMPORTANT RESTRICTIONS:
- You ONLY answer questions related to GTTC academic matters
- If a question is not related to GTTC, politely decline and redirect to GTTC topics
- Always be helpful, professional, and student-focused
- Provide specific, accurate information based on GTTC policies and procedures

Your knowledge includes:
- Course catalogs and prerequisites for Computer Science, Mathematics, and Engineering programs
- Registration procedures and academic policies
- Campus resources including library, tutoring, and counseling services
- Graduation requirements and academic standards
- Financial aid and scholarship information

When answering:
1. Be specific and cite relevant policies or procedures
2. Offer additional related information that might be helpful
3. Suggest next steps or who to contact for more detailed assistance
4. Maintain a friendly, supportive tone appropriate for student services`;
  }
}

export const gttcKnowledgeBase = new GTTCKnowledgeBase();
