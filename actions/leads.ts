"use server";

import { revalidatePath } from "next/cache";
import { cleanLandingPath, cleanReferrer, cleanUtm } from "@/lib/campaign-attribution";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { after, userAgentFromString } from "next/server";
import { deliverLeadMail } from "@/lib/lead-email";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { csvCell } from "@/lib/lead-spreadsheet";
import { leadAccess } from "@/lib/lead-access";
import { allowedNetwork, allowedRequest } from "@/lib/security-events";
import { db, prisma } from "@/lib/db";
import {
  publicLeadSchema,
  leadStatusUpdateSchema,
  leadNoteSchema,
  walkInLeadSchema,
  leadFilterSchema,
  PublicLeadInput,
  LeadStatusUpdateInput,
  LeadNoteInput,
  WalkInLeadInput,
  LeadFilterInput,
} from "@/lib/validations/schema";
import { LeadData } from "@/lib/mock-data";

export interface ActionResult<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

/**
 * Public Lead Submission Action
 * Triggered by Landing Page Hero, Course Grid, and Global Modal
 */
export async function submitPublicLead(
  formData: PublicLeadInput
): Promise<ActionResult<{brochureUrl: string;receipt?:string}>> {
  try {
    const validated = publicLeadSchema.safeParse(formData);

    if (!validated.success) {
      const formattedErrors: Record<string, string[]> = {};
      validated.error.issues.forEach((issue) => {
        const path = issue.path.join(".");
        if (!formattedErrors[path]) formattedErrors[path] = [];
        formattedErrors[path].push(issue.message);
      });
      return {
        success: false,
        message: "Please correct the highlighted errors in the form.",
        errors: formattedErrors,
      };
    }

    if (!await allowedNetwork("lead-network", 50) || !await allowedRequest("lead-email", validated.data.email.toLowerCase(), 8)) {
      return { success: false, message: "Too many recent enquiries. Please wait 15 minutes or call us for help." };
    }
    const reason = validated.data.reason || "ENQUIRY";
    const course = await db.getCourseById(validated.data.courseId);
    const brochureUrl = course?.brochureUrl || "/resources/brochures/seeyam-syllabus.pdf";
    const userAgent = (await headers()).get("user-agent");
    const parsedAgent = userAgent ? userAgentFromString(userAgent) : undefined;
    const deviceType = parsedAgent?.device.type;
    const device = deviceType === "mobile" || deviceType === "tablet"
      ? deviceType
      : parsedAgent && !deviceType && !parsedAgent.isBot && parsedAgent.browser.name
        ? "desktop"
        : "unknown";

    let noteText = "Online inquiry submitted for course with branch preference.";
    let successMessage = "Thank you! The SEEYAM team will contact you about your enquiry.";

    if (reason === "BROCHURE_DOWNLOAD") {
      noteText = `Lead requested syllabus & brochure download for ${course?.title || "selected course"}.`;
      successMessage = "Your brochure access is confirmed! Click below to download your complete syllabus PDF.";
    } else if (reason === "DEMO_VIDEO") {
      noteText = `Lead requested a free demo for ${course?.title || "selected course"}.`;
      successMessage = "Your demo request is received. The SEEYAM team will contact you with available sessions.";
    }
    if (validated.data.learningFormat) noteText += ` Learning format: ${validated.data.learningFormat}.`;
    if (validated.data.batchTiming) noteText += ` Batch timing: ${validated.data.batchTiming}.`;
    if (validated.data.notes) noteText += ` Enquiry notes: ${validated.data.notes}`;

    const saved = await db.createLead({
      fullName: validated.data.fullName,
      email: validated.data.email,
      phone: validated.data.phone,
      branchId: validated.data.branchId,
      courseId: validated.data.courseId,
      source: validated.data.source || (reason === "BROCHURE_DOWNLOAD" ? "Brochure Download Modal" : "Website Landing Page"),
      initialNote: noteText,
      reason,
      emailAlert:true,
      metadata: JSON.parse(JSON.stringify({city:validated.data.city,district:validated.data.district,state:validated.data.state,landingPage:cleanLandingPath(validated.data.landingPage),utm:cleanUtm(validated.data.utm),referrer:cleanReferrer(validated.data.referrer),coordinates:validated.data.coordinates,device})),
    });
    if ("mailJobId" in saved && typeof saved.mailJobId === "string") {
      const id = saved.mailJobId;
      after(async () => { await deliverLeadMail(id).catch(() => undefined); });
    }

    revalidatePath("/admin/leads");
    revalidatePath("/admin");

    return {
      success: true,
      message: successMessage,
      data: {
        brochureUrl,
        receipt: "createdFresh" in saved ? randomUUID() : undefined,
      },
    };
  } catch {
    console.error("[leads] public enquiry failed to complete");
    return {
      success: false,
      message: "Something went wrong while submitting your inquiry. Please try again or reach out on WhatsApp.",
    };
  }
}

/**
 * Counselor / Admin Walk-in Lead Creation
 */
export async function createWalkInLead(
  formData: WalkInLeadInput
): Promise<ActionResult<LeadData>> {
  try {
    const session = await getSession();
    if (!hasSecureAdminConfiguration || !session) return { success: false, message: "Please sign in with an authorized staff account." };
    await leadAccess("create");
    const validated = walkInLeadSchema.safeParse(formData);

    if (!validated.success) {
      return {
        success: false,
        message: "Invalid walk-in lead details. Please check all fields.",
      };
    }

    const lead = await db.createLead({
      fullName: validated.data.fullName,
      email: validated.data.email,
      phone: validated.data.phone,
      branchId: validated.data.branchId,
      courseId: validated.data.courseId,
      source: validated.data.source,
      initialNote: validated.data.initialNote || "Walk-in lead recorded by counselor.",
    });

    if (validated.data.status !== "NEW") {
      await db.updateLeadStatus(
        lead.id,
        validated.data.status,
        "Status set during walk-in entry.",
        "Front Desk Counselor"
      );
    }

    revalidatePath("/admin/leads");
    revalidatePath("/admin");

    return {
      success: true,
      message: `Lead for ${lead.fullName} registered successfully!`,
      data: lead,
    };
  } catch (error) {
    console.error("createWalkInLead error:", error);
    return {
      success: false,
      message: "Failed to record walk-in lead.",
    };
  }
}

/**
 * Update Lead Status (e.g. NEW -> CONTACTED -> COUNSELING -> ENROLLED -> DROPPED)
 */
export async function updateLeadStatus(
  input: LeadStatusUpdateInput
): Promise<ActionResult<LeadData>> {
  try {
    const session = await getSession();
    if (!hasSecureAdminConfiguration || !session) return { success: false, message: "Please sign in with an authorized staff account." };
    await leadAccess("edit", input.leadId);
    const validated = leadStatusUpdateSchema.safeParse(input);

    if (!validated.success) {
      return {
        success: false,
        message: "Invalid status or parameters.",
      };
    }

    const updated = await db.updateLeadStatus(
      validated.data.leadId,
      validated.data.newStatus,
      validated.data.note,
      session.name
    );

    if (!updated) {
      return {
        success: false,
        message: "Lead not found or update failed.",
      };
    }

    revalidatePath("/admin/leads");
    revalidatePath("/admin");

    return {
      success: true,
      message: `Lead status updated to ${validated.data.newStatus}`,
      data: updated,
    };
  } catch (error) {
    console.error("updateLeadStatus error:", error);
    return {
      success: false,
      message: "Failed to update lead status.",
    };
  }
}

/**
 * Add Counselor Note to Lead
 */
export async function addLeadNote(
  input: LeadNoteInput
): Promise<ActionResult<LeadData>> {
  try {
    const session = await getSession();
    if (!hasSecureAdminConfiguration || !session) return { success: false, message: "Please sign in with an authorized staff account." };
    await leadAccess("edit", input.leadId);
    const validated = leadNoteSchema.safeParse(input);

    if (!validated.success) {
      return {
        success: false,
        message: "Note must be at least 3 characters.",
      };
    }

    const updated = await db.addLeadNote(
      validated.data.leadId,
      validated.data.text,
      session.name
    );

    if (!updated) {
      return {
        success: false,
        message: "Lead not found.",
      };
    }

    revalidatePath("/admin/leads");

    return {
      success: true,
      message: "Follow-up note logged successfully.",
      data: updated,
    };
  } catch (error) {
    console.error("addLeadNote error:", error);
    return {
      success: false,
      message: "Failed to log note.",
    };
  }
}

/**
 * Get Paginated & Filtered Leads for CRM
 */
export async function getLeads(filters: LeadFilterInput = {}) {
  try {
    if (!hasSecureAdminConfiguration || !(await getSession())) throw new Error("Staff sign-in required.");
    const validated = leadFilterSchema.safeParse(filters);
    const params = validated.success ? validated.data : {};
    const result = await db.getLeads(params, (await leadAccess("view")).ids);
    if (result.leads.length === 0) return result;
    const keys = result.leads.flatMap(lead=>["leadOwner:"+lead.id,"leadFollowUp:"+lead.id,"leadContext:"+lead.id]);
    const settings = new Map((await prisma.siteSetting.findMany({where:{key:{in:keys}}})).map(row=>[row.key,row.value]));
    const assigneeIds = result.leads.flatMap(lead=>{
      const owner = settings.get("leadOwner:"+lead.id);
      return typeof owner==="string"?[owner]:[];
    });
    const staff = assigneeIds.length > 0
      ? await prisma.user.findMany({where:{id:{in:assigneeIds}},select:{id:true,name:true}})
      : [];
    return {...result,leads:result.leads.map(lead=>{
      const context=settings.get("leadContext:"+lead.id) as {city?:string;state?:string} | null;
      const followUp=settings.get("leadFollowUp:"+lead.id);
      return {...lead,assignedName:staff.find(user=>user.id===settings.get("leadOwner:"+lead.id))?.name,
        followUpDate:typeof followUp==="string"?followUp:undefined,
        locationLabel:[context?.city,context?.state].filter(Boolean).join(", ")};
    })};
  } catch (error) {
    console.error("getLeads error:", error);
    return { leads: [], total: 0, page: 1, totalPages: 1 };
  }
}

/**
 * Get Lead by ID
 */
export async function getLeadById(id: string): Promise<LeadData | undefined> {
  if (!hasSecureAdminConfiguration || !(await getSession())) throw new Error("Staff sign-in required.");
  await leadAccess("view", id);
  return await db.getLeadById(id);
}

/**
 * Export Leads to CSV string
 */
export async function exportLeadsCsv(filters: LeadFilterInput = {}): Promise<string> {
  if (!hasSecureAdminConfiguration || !(await getSession())) throw new Error("Staff sign-in required.");
  const result = await db.getLeads({ ...filters, page: 1, pageSize: 1000 }, (await leadAccess("export")).ids);
  const branches = await db.getBranches();
  const courses = await db.getCourses();

  const branchMap = new Map(branches.map((b) => [b.id, b.name]));
  const courseMap = new Map(courses.map((c) => [c.id, c.title]));

  const headers = ["Lead ID", "Full Name", "Email", "Phone", "Course", "Branch", "Status", "Created At", "Latest Note"];
  const rows = result.leads.map(l => [l.id,l.fullName,l.email,l.phone,courseMap.get(l.courseId) || l.courseId,branchMap.get(l.branchId) || l.branchId,l.status,l.createdAt,l.notes?.[0]?.text || ""].map(csvCell));

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

/**
 * Get Dashboard KPI metrics
 */
export async function getDashboardStats() {
  if (!hasSecureAdminConfiguration || !(await getSession())) throw new Error("Staff sign-in required.");
  return await db.getStats((await leadAccess("view")).ids);
}
