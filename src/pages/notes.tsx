import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, NotebookPen, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { PageContainer } from "@/components/common";
import { EmptyState } from "@/components/ui/data-display";
import { useAcademy } from "@/lib/store/academy-store";
import { relativeTime } from "@/lib/utils";
import type { Note } from "@/types/academy";

function NoteCard({ note }: { note: Note }) {
  const { actions } = useAcademy();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(note.content);

  const save = () => {
    actions.saveNote({
      lessonId: note.lessonId,
      lessonTitle: note.lessonTitle,
      lessonUrl: note.lessonUrl,
      content: value,
    });
    setEditing(false);
    toast.success("Note updated", { duration: 1500 });
  };

  return (
    <article className="surface-card p-4">
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <Link
            to={note.lessonUrl}
            className="text-[13px] font-medium text-foreground hover:underline"
          >
            {note.lessonTitle}
          </Link>
          <p className="mt-0.5 text-[9.5px] text-muted-foreground/70">
            Updated {relativeTime(note.updatedAt)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={editing ? "Cancel editing" : "Edit note"}
            onClick={() => {
              setEditing((current) => !current);
              setValue(note.content);
            }}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Delete note"
            onClick={() => {
              actions.deleteNote(note.id);
              toast("Note deleted", { duration: 1500 });
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
      {editing ? (
        <div className="mt-3">
          <Textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="min-h-[120px] text-[12.5px]"
            autoFocus
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={save}>
              Save note
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground-muted">
          {note.content}
        </p>
      )}
    </article>
  );
}

export function NotesPage() {
  const { state } = useAcademy();
  const notes = state.notes.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <PageContainer>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          Personal
        </p>
        <h1 className="text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[2.2rem]">
          My notes
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Every note you have attached to a lesson. Notes autosave while you read and are stored in
          this browser.
        </p>
      </header>

      {notes.length === 0 ? (
        <EmptyState
          icon={<NotebookPen className="h-5 w-5" />}
          title="No notes yet"
          description="Open any lesson and use “Add note” to capture the mental model, an API you want to remember, or a question worth revisiting."
          action={
            <Button size="sm" asChild>
              <Link to="/learn/foundations/modern-php/php-execution-model">
                Open a lesson <ArrowRight />
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
