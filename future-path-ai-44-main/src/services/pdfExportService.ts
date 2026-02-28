import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { DashboardData } from "./aiAnalysisService";

export function generateCareerPDF(
  data: DashboardData,
  plan: { phase1: { title: string; tasks: string[] }; phase2: { title: string; tasks: string[] }; phase3: { title: string; tasks: string[] } },
  userEmail: string
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Title
  doc.setFontSize(22);
  doc.setTextColor(124, 58, 237);
  doc.text("FuturePath AI", pageWidth / 2, y, { align: "center" });
  y += 10;
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text("Bao cao phan tich nghe nghiep ca nhan hoa", pageWidth / 2, y, { align: "center" });
  y += 10;
  doc.setFontSize(9);
  doc.text(`Email: ${userEmail} | Ngay tao: ${new Date().toLocaleDateString("vi-VN")}`, pageWidth / 2, y, { align: "center" });
  y += 15;

  // Line separator
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.5);
  doc.line(20, y, pageWidth - 20, y);
  y += 10;

  // Career Readiness Score
  doc.setFontSize(14);
  doc.setTextColor(30, 30, 30);
  doc.text("1. Career Readiness Score", 20, y);
  y += 8;
  doc.setFontSize(24);
  doc.setTextColor(124, 58, 237);
  doc.text(`${data.careerReadinessScore}/100`, 20, y);
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const readinessLines = doc.splitTextToSize(data.readinessLabel, pageWidth - 40);
  doc.text(readinessLines, 20, y);
  y += readinessLines.length * 5 + 10;

  // Skill Profile Table
  doc.setFontSize(14);
  doc.setTextColor(30, 30, 30);
  doc.text("2. Ho so nang luc", 20, y);
  y += 5;

  autoTable(doc, {
    startY: y,
    head: [["Ky nang", "Diem so", "Muc do"]],
    body: data.radarData.map((r) => [
      r.subject,
      `${r.score}/100`,
      r.score >= 75 ? "Manh" : r.score >= 50 ? "Kha" : "Can cai thien",
    ]),
    theme: "grid",
    headStyles: { fillColor: [124, 58, 237], textColor: 255, fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    margin: { left: 20, right: 20 },
  });

  y = (doc as any).lastAutoTable.finalY + 15;

  // Top 3 Career Recommendations
  doc.setFontSize(14);
  doc.setTextColor(30, 30, 30);
  doc.text("3. Top 3 nganh nghe phu hop", 20, y);
  y += 5;

  autoTable(doc, {
    startY: y,
    head: [["#", "Nganh nghe", "Phu hop (%)", "Do tin cay", "Muc luong", "Xu huong"]],
    body: data.topCareers.map((c, i) => [
      `${i + 1}`,
      c.career.name,
      `${c.matchPercentage}%`,
      c.confidence,
      c.career.salaryRange,
      c.career.trend === "rising" ? "Tang truong" : c.career.trend === "stable" ? "On dinh" : "Giam",
    ]),
    theme: "grid",
    headStyles: { fillColor: [124, 58, 237], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8 },
    margin: { left: 20, right: 20 },
  });

  y = (doc as any).lastAutoTable.finalY + 15;

  // Check page break
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  // Skill Gaps
  if (data.skillGaps.length > 0) {
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 30);
    doc.text("4. Goi y cai thien ky nang", 20, y);
    y += 5;

    autoTable(doc, {
      startY: y,
      head: [["Ky nang", "Hien tai", "Khuyen nghi", "Cach cai thien"]],
      body: data.skillGaps.map((g) => [g.skill, `${g.current}`, `${g.recommended}`, g.improvement]),
      theme: "grid",
      headStyles: { fillColor: [124, 58, 237], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 20, right: 20 },
      columnStyles: { 3: { cellWidth: 60 } },
    });

    y = (doc as any).lastAutoTable.finalY + 15;
  }

  // 90-Day Plan
  doc.addPage();
  y = 20;
  doc.setFontSize(14);
  doc.setTextColor(30, 30, 30);
  doc.text("5. Ke hoach hanh dong 90 ngay", 20, y);
  y += 10;

  [plan.phase1, plan.phase2, plan.phase3].forEach((phase) => {
    doc.setFontSize(11);
    doc.setTextColor(124, 58, 237);
    doc.text(phase.title, 20, y);
    y += 7;
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    phase.tasks.forEach((task) => {
      const lines = doc.splitTextToSize(`• ${task}`, pageWidth - 50);
      doc.text(lines, 25, y);
      y += lines.length * 5 + 2;
    });
    y += 5;
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
  });

  // Footer
  y += 10;
  doc.setDrawColor(124, 58, 237);
  doc.line(20, y, pageWidth - 20, y);
  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text("FuturePath AI - He thong dinh huong tuong lai thong minh cho hoc sinh Viet Nam", pageWidth / 2, y, { align: "center" });
  y += 5;
  doc.text("Bao cao nay duoc tao tu dong boi thuat toan Vector Matching AI", pageWidth / 2, y, { align: "center" });

  doc.save("FuturePath_AI_Report.pdf");
}
