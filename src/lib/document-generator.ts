import MarkdownIt from "markdown-it";
import { mdToPdf } from "md-to-pdf";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { z } from "zod";
import { debugLog } from "./debug.js";

export const CVDataSchema = z.object({
  personalInfo: z.object({
    fullName: z.string().min(1),
    email: z.string().min(1),
    phone: z.string().optional(),
    location: z.string().optional(),
    linkedIn: z.string().optional(),
    github: z.string().optional(),
    website: z.string().optional()
  }),
  summary: z.string(),
  skills: z.object({
    technical: z.array(z.string()),
    soft: z.array(z.string()).optional(),
    languages: z.array(z.string()).optional(),
    certifications: z.array(z.string()).optional()
  }),
  experience: z.array(z.object({
    jobTitle: z.string(),
    company: z.string(),
    location: z.string().optional(),
    duration: z.string(),
    description: z.string().optional(),
    achievements: z.array(z.string())
  })),
  education: z.array(z.object({
    degree: z.string(),
    institution: z.string(),
    location: z.string().optional(),
    graduationYear: z.string(),
    gpa: z.string().optional(),
    honors: z.array(z.string()).optional()
  })),
  projects: z.array(z.object({
    name: z.string(),
    description: z.string(),
    technologies: z.array(z.string()),
    url: z.string().optional()
  })).optional()
});

export type CVData = z.infer<typeof CVDataSchema>;

export enum OutputFormat {
  MARKDOWN = "markdown",
  PDF = "pdf",
  HTML = "html"
}

/**
 * Convert CV data to Markdown format
 */
export function formatCVAsMarkdown(cvData: CVData): string {
  if (!cvData || typeof cvData !== "object") {
    throw new Error("Invalid CV data: Expected an object");
  }

  if (!cvData.personalInfo || !cvData.personalInfo.fullName) {
    throw new Error("Invalid CV data: Missing personalInfo.fullName");
  }

  let markdown = "";

  markdown += `# ${cvData.personalInfo.fullName}\n\n`;

  const contactInfo = [
    cvData.personalInfo.email,
    cvData.personalInfo.phone,
    cvData.personalInfo.location,
    cvData.personalInfo.linkedIn,
    cvData.personalInfo.github,
    cvData.personalInfo.website
  ].filter(Boolean);

  if (contactInfo.length > 0) {
    markdown += `**Contact:** ${contactInfo.join(" | ")}\n\n`;
  }

  markdown += "---\n\n";

  markdown += "## Professional Summary\n\n";
  markdown += `${cvData.summary}\n\n`;

  markdown += "## Skills\n\n";

  if (cvData.skills && typeof cvData.skills === "object") {
    if (cvData.skills.technical && Array.isArray(cvData.skills.technical) && cvData.skills.technical.length > 0) {
      markdown += `**Technical Skills:** ${cvData.skills.technical.join(", ")}\n\n`;
    }

    if (cvData.skills.soft && Array.isArray(cvData.skills.soft) && cvData.skills.soft.length > 0) {
      markdown += `**Soft Skills:** ${cvData.skills.soft.join(", ")}\n\n`;
    }

    if (cvData.skills.languages && Array.isArray(cvData.skills.languages) && cvData.skills.languages.length > 0) {
      markdown += `**Languages:** ${cvData.skills.languages.join(", ")}\n\n`;
    }

    if (cvData.skills.certifications && Array.isArray(cvData.skills.certifications) && cvData.skills.certifications.length > 0) {
      markdown += `**Certifications:** ${cvData.skills.certifications.join(", ")}\n\n`;
    }
  }

  markdown += "## Experience\n\n";
  if (cvData.experience && Array.isArray(cvData.experience)) {
    cvData.experience.forEach((exp) => {
      if (!exp.jobTitle || !exp.company) {
        return;
      }

      markdown += `### ${exp.jobTitle} | ${exp.company}\n`;

      const expDetails = [exp.location, exp.duration].filter(Boolean);
      if (expDetails.length > 0) {
        markdown += `*${expDetails.join(" | ")}*\n\n`;
      }

      if (exp.description) {
        markdown += `${exp.description}\n\n`;
      }

      if (exp.achievements && Array.isArray(exp.achievements) && exp.achievements.length > 0) {
        markdown += "**Key Achievements:**\n";
        exp.achievements.forEach((achievement) => {
          if (typeof achievement === "string") {
            const cleanAchievement = achievement.replace(/\*\*(.*?)\*\*/g, "$1");
            markdown += `- ${cleanAchievement}\n`;
          }
        });
        markdown += "\n";
      }
    });
  }

  markdown += "## Education\n\n";
  if (cvData.education && Array.isArray(cvData.education)) {
    cvData.education.forEach((edu) => {
      if (!edu.degree || !edu.institution) {
        return;
      }

      markdown += `### ${edu.degree}\n`;
      markdown += `**${edu.institution}**`;

      const eduDetails = [edu.location, edu.graduationYear];
      if (edu.gpa) eduDetails.push(`GPA: ${edu.gpa}`);

      if (eduDetails.filter(Boolean).length > 0) {
        markdown += ` | *${eduDetails.filter(Boolean).join(" | ")}*`;
      }
      markdown += "\n\n";

      if (edu.honors && Array.isArray(edu.honors) && edu.honors.length > 0) {
        markdown += `**Honors:** ${edu.honors.join(", ")}\n\n`;
      }
    });
  }

  if (cvData.projects && Array.isArray(cvData.projects) && cvData.projects.length > 0) {
    markdown += "## Projects\n\n";
    cvData.projects.forEach((project) => {
      if (!project.name || !project.description) {
        return;
      }

      markdown += `### ${project.name}\n`;

      if (project.url) {
        markdown += `*Project URL: ${project.url}*\n\n`;
      }

      markdown += `${project.description}\n\n`;

      if (project.technologies && Array.isArray(project.technologies)) {
        markdown += `**Technologies:** ${project.technologies.join(", ")}\n\n`;
      }
    });
  }

  return markdown;
}

/**
 * Convert CV data to HTML format
 */
export function formatCVAsHTML(cvData: CVData): string {
  const markdown = formatCVAsMarkdown(cvData);
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true
  });

  const htmlContent = md.render(markdown);

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${cvData.personalInfo.fullName} - Resume</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            background: #fff;
        }
        
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        
        h2 {
            color: #2980b9;
            border-bottom: 1px solid #bdc3c7;
            padding-bottom: 5px;
            margin-top: 30px;
        }
        
        h3 {
            color: #34495e;
            margin-bottom: 5px;
        }
        
        hr {
            border: none;
            border-top: 2px solid #ecf0f1;
            margin: 20px 0;
        }
        
        strong {
            color: #2c3e50;
        }
        
        em {
            color: #7f8c8d;
        }
        
        ul {
            padding-left: 20px;
        }
        
        li {
            margin-bottom: 5px;
        }
        
        @media print {
            body {
                padding: 0;
                background: white;
            }
            
            h1, h2, h3 {
                page-break-after: avoid;
            }
        }
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`;
}

export interface PDFOptions {
  pageSize?: string;
  margins?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}

async function createTemporaryPdfStylesheet(): Promise<string> {
  const tempCssPath = path.join(os.tmpdir(), `cv-style-${Date.now()}-${Math.random().toString(36).slice(2)}.css`);

  const baseFontSize = process.env.PDF_BASE_FONT_SIZE || "12px";
  const lineHeight = process.env.PDF_LINE_HEIGHT || "1.4";
  const h1FontSize = process.env.PDF_H1_FONT_SIZE || "20px";
  const h2FontSize = process.env.PDF_H2_FONT_SIZE || "15px";
  const h3FontSize = process.env.PDF_H3_FONT_SIZE || "13px";
  const paragraphSpacing = process.env.PDF_PARAGRAPH_SPACING || "8px";
  const sectionSpacing = process.env.PDF_SECTION_SPACING || "12px";

  const cssContent = `body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Calibri', sans-serif;
          font-size: ${baseFontSize};
          line-height: ${lineHeight};
          color: #333;
          max-width: none;
          margin: 0;
          padding: 20px;
        }
        h1 {
          color: #2c3e50;
          border-bottom: 2px solid #3498db;
          padding-bottom: 6px;
          margin-bottom: ${sectionSpacing};
          margin-top: 0;
          font-size: ${h1FontSize};
          font-weight: 600;
          line-height: 1.2;
        }
        h2 {
          color: #2980b9;
          border-bottom: 1px solid #bdc3c7;
          padding-bottom: 3px;
          margin-top: ${sectionSpacing};
          margin-bottom: ${paragraphSpacing};
          font-size: ${h2FontSize};
          font-weight: 600;
          line-height: 1.3;
        }
        h3 {
          color: #34495e;
          margin-bottom: 4px;
          margin-top: ${paragraphSpacing};
          font-size: ${h3FontSize};
          font-weight: 600;
          line-height: 1.3;
        }
        p {
          margin-top: 0;
          margin-bottom: ${paragraphSpacing};
        }
        strong {
          color: #2c3e50;
          font-weight: 600;
        }
        em {
          color: #7f8c8d;
        }
        ul {
          margin: ${paragraphSpacing} 0;
          padding-left: 20px;
        }
        li {
          margin-bottom: 3px;
          line-height: ${lineHeight};
        }
        hr {
          border: none;
          border-top: 1px solid #ecf0f1;
          margin: 20px 0;
        }
        pre, code {
          white-space: pre-wrap;
          font-family: inherit;
        }`;

  await fs.writeFile(tempCssPath, cssContent, "utf-8");
  return tempCssPath;
}

/**
 * Generate a PDF from raw markdown content (CV, cover letter, or other docs).
 */
export async function generatePdfFromMarkdown(
  markdown: string,
  outputPath: string,
  fileName: string,
  pdfOptions?: PDFOptions
): Promise<string> {
  await fs.mkdir(outputPath, { recursive: true });

  const baseName = fileName.replace(/\.[^/.]+$/, "");
  const filePath = path.resolve(outputPath, `${baseName}.pdf`);
  const tempCssPath = await createTemporaryPdfStylesheet();

  debugLog(`Generating PDF at: ${filePath}`);

  try {
    const pageSize = pdfOptions?.pageSize || process.env.PDF_PAGE_SIZE || "A4";
    const margins = {
      top: pdfOptions?.margins?.top || process.env.PDF_MARGIN_TOP || "10mm",
      right: pdfOptions?.margins?.right || process.env.PDF_MARGIN_RIGHT || "10mm",
      bottom: pdfOptions?.margins?.bottom || process.env.PDF_MARGIN_BOTTOM || "10mm",
      left: pdfOptions?.margins?.left || process.env.PDF_MARGIN_LEFT || "10mm"
    };

    debugLog(`PDF page size: ${pageSize}; margins: ${JSON.stringify(margins)}`);

    const pdf = await mdToPdf(
      { content: markdown },
      {
        dest: filePath,
        pdf_options: {
          format: pageSize as "A4" | "Letter" | "Legal",
          margin: margins,
          printBackground: true
        },
        launch_options: {
          args: ["--no-sandbox", "--disable-setuid-sandbox"]
        },
        stylesheet: [tempCssPath]
      }
    );

    if (!pdf || !pdf.filename) {
      throw new Error("PDF generation failed - no output file created");
    }

    await fs.access(filePath);
    return filePath;
  } catch (error) {
    throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  } finally {
    try {
      await fs.unlink(tempCssPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Generate CV document in specified format
 */
export async function generateDocument(
  cvData: CVData,
  outputPath: string,
  fileName: string,
  format: OutputFormat = OutputFormat.PDF,
  pdfOptions?: PDFOptions
): Promise<string> {
  await fs.mkdir(outputPath, { recursive: true });

  const baseName = fileName.replace(/\.[^/.]+$/, "");
  const parsed = CVDataSchema.safeParse(cvData);
  if (!parsed.success) {
    throw new Error(`Invalid CV data: ${parsed.error.issues.map((issue) => issue.message).join("; ")}`);
  }
  const validCvData = parsed.data;

  switch (format) {
    case OutputFormat.MARKDOWN: {
      const markdown = formatCVAsMarkdown(validCvData);
      const filePath = path.join(outputPath, `${baseName}.md`);
      await fs.writeFile(filePath, markdown, "utf-8");
      return filePath;
    }

    case OutputFormat.HTML: {
      const html = formatCVAsHTML(validCvData);
      const filePath = path.join(outputPath, `${baseName}.html`);
      await fs.writeFile(filePath, html, "utf-8");
      return filePath;
    }

    case OutputFormat.PDF: {
      const markdown = formatCVAsMarkdown(validCvData);
      return generatePdfFromMarkdown(markdown, outputPath, baseName, pdfOptions);
    }

    default: {
      const _exhaustive: never = format;
      throw new Error(`Unsupported format: ${_exhaustive}`);
    }
  }
}
