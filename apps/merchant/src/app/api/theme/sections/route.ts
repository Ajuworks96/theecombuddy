import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { themeService } from "@/lib/theme-service";

export async function GET(_req: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const theme = await themeService.getTheme("draft", session.token);
    return NextResponse.json({
      sections: theme.sections || [],
      count: theme.sections?.length || 0,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to load homepage sections" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body?.type) {
      return NextResponse.json({ error: "Section type is required" }, { status: 400 });
    }
    const sections = await themeService.addSection(
      {
        type: body.type,
        title: body.title,
        subtitle: body.subtitle,
        config: body.config,
      },
      session.user.email,
      session.token
    );
    return NextResponse.json({ sections }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to create homepage section" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Section id is required" }, { status: 400 });
    }
    const sections = await themeService.deleteSection(id, session.user.email, session.token);
    return NextResponse.json({ sections });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete homepage section" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Check if reordering array
    if (Array.isArray(body?.sectionIds)) {
      const reordered = await themeService.reorderSections(body.sectionIds, session.user.email, session.token);
      return NextResponse.json({
        message: "Homepage sections reordered successfully",
        sections: reordered,
      });
    }

    // Individual section toggle/update
    if (body?.id) {
      const draft = await themeService.getTheme("draft", session.token);
      const sections = draft.sections || [];
      const index = sections.findIndex((s) => s.id === body.id);

      if (index === -1) {
        return NextResponse.json(
          { error: `Section '${body.id}' not found` },
          { status: 404 }
        );
      }

      sections[index] = {
        ...sections[index],
        isEnabled: typeof body.isEnabled === "boolean" ? body.isEnabled : sections[index].isEnabled,
        title: body.title || sections[index].title,
        subtitle: body.subtitle !== undefined ? body.subtitle : sections[index].subtitle,
        config: { ...(sections[index].config || {}), ...(body.config || {}) },
      };

      await themeService.saveDraft({ sections }, session.user.email, session.token);
      return NextResponse.json({
        message: "Homepage section updated successfully",
        section: sections[index],
      });
    }

    return NextResponse.json(
      { error: "Payload must contain sectionIds array or section update object" },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update homepage sections" },
      { status: 500 }
    );
  }
}
