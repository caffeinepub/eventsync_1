import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  KeyRound,
  Loader2,
  Mic2,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Event, Session } from "../backend";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateSession,
  useDeleteSession,
  useGetEvent,
  useGetSessions,
  useIsCallerAdmin,
  useUpdateEvent,
  useUpdateSession,
} from "../hooks/useQueries";

const EMPTY_SESSION: Omit<Session, "id"> = {
  title: "",
  speaker: "",
  startTime: "",
  endTime: "",
  description: "",
};

const SKELETON_ADMIN = ["sk-a-1", "sk-a-2", "sk-a-3", "sk-a-4"];

function SessionForm({
  initial,
  onSubmit,
  isPending,
  onClose,
}: {
  initial: Omit<Session, "id">;
  onSubmit: (data: Omit<Session, "id">) => void;
  isPending: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState(initial);

  const update = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label htmlFor="sess-title">Session Title</Label>
          <Input
            id="sess-title"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g., The Future of Generative AI"
            data-ocid="admin.session.input"
          />
        </div>
        <div className="col-span-2">
          <Label htmlFor="sess-speaker">Speaker</Label>
          <Input
            id="sess-speaker"
            value={form.speaker}
            onChange={(e) => update("speaker", e.target.value)}
            placeholder="e.g., Dr. Sarah Chen"
            data-ocid="admin.session.input"
          />
        </div>
        <div>
          <Label htmlFor="sess-start">Start Time</Label>
          <Input
            id="sess-start"
            value={form.startTime}
            onChange={(e) => update("startTime", e.target.value)}
            placeholder="e.g., 09:00 AM"
            data-ocid="admin.session.input"
          />
        </div>
        <div>
          <Label htmlFor="sess-end">End Time</Label>
          <Input
            id="sess-end"
            value={form.endTime}
            onChange={(e) => update("endTime", e.target.value)}
            placeholder="e.g., 10:00 AM"
            data-ocid="admin.session.input"
          />
        </div>
        <div className="col-span-2">
          <Label htmlFor="sess-desc">Description</Label>
          <Textarea
            id="sess-desc"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Brief description of the session topic and key takeaways..."
            rows={3}
            data-ocid="admin.session.textarea"
          />
        </div>
      </div>
      <DialogFooter>
        <Button
          variant="outline"
          onClick={onClose}
          data-ocid="admin.session.cancel_button"
        >
          Cancel
        </Button>
        <Button
          onClick={() => onSubmit(form)}
          disabled={isPending || !form.title || !form.speaker}
          data-ocid="admin.session.submit_button"
        >
          {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {isPending ? "Saving..." : "Save Session"}
        </Button>
      </DialogFooter>
    </div>
  );
}

function EditSessionDialog({
  session,
  onUpdate,
  isPending,
}: {
  session: Session;
  onUpdate: (s: Session) => void;
  isPending: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          data-ocid="admin.session.edit_button"
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.session.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Edit Session</DialogTitle>
        </DialogHeader>
        <SessionForm
          initial={{
            title: session.title,
            speaker: session.speaker,
            startTime: session.startTime,
            endTime: session.endTime,
            description: session.description,
          }}
          onSubmit={(data) => {
            onUpdate({ ...data, id: session.id });
            setOpen(false);
          }}
          isPending={isPending}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ClaimAdminPanel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [claiming, setClaiming] = useState(false);

  const handleClaim = async () => {
    if (!actor || !token.trim()) return;
    setClaiming(true);
    try {
      await actor._initializeAccessControlWithSecret(token.trim());
      toast.success("Admin access granted!");
      await queryClient.invalidateQueries();
      await queryClient.refetchQueries();
    } catch {
      toast.error("Invalid token. Check you're using the correct admin token.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="max-w-md w-full p-8" data-ocid="admin.card">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <KeyRound className="w-7 h-7 text-primary" />
              </div>
              <h2 className="font-display font-bold text-xl mb-1">
                Claim Admin Access
              </h2>
              <p className="text-sm text-muted-foreground">
                Enter your admin token to unlock the admin panel.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="admin-token">Admin Token</Label>
                <Input
                  id="admin-token"
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste your admin token here"
                  onKeyDown={(e) => e.key === "Enter" && handleClaim()}
                  data-ocid="admin.token.input"
                />
              </div>
              <Button
                className="w-full"
                onClick={handleClaim}
                disabled={claiming || !token.trim()}
                data-ocid="admin.token.submit_button"
              >
                {claiming ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4 mr-2" />
                )}
                {claiming ? "Claiming..." : "Claim Admin"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate({ to: "/" })}
                data-ocid="admin.secondary_button"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: event, isLoading: eventLoading } = useGetEvent();
  const { data: sessions, isLoading: sessionsLoading } = useGetSessions();

  const { mutate: updateEvent, isPending: updatingEvent } = useUpdateEvent();
  const { mutate: createSession, isPending: creatingSession } =
    useCreateSession();
  const { mutate: updateSession, isPending: updatingSession } =
    useUpdateSession();
  const { mutate: deleteSession, isPending: deletingSession } =
    useDeleteSession();

  const [eventForm, setEventForm] = useState<Event>({
    name: "",
    date: "",
    description: "",
  });
  const [eventFormInit, setEventFormInit] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Initialize event form when data loads
  if (event && !eventFormInit) {
    setEventForm(event);
    setEventFormInit(true);
  }

  const handleUpdateEvent = () => {
    updateEvent(eventForm, {
      onSuccess: () => toast.success("Event updated successfully!"),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to update event",
        ),
    });
  };

  const handleCreateSession = (data: Omit<Session, "id">) => {
    createSession(
      { ...data, id: BigInt(0) },
      {
        onSuccess: () => {
          toast.success(`Session "${data.title}" created!`);
          setAddDialogOpen(false);
        },
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to create session",
          ),
      },
    );
  };

  const handleUpdateSession = (session: Session) => {
    updateSession(session, {
      onSuccess: () => toast.success("Session updated!"),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to update session",
        ),
    });
  };

  const handleDeleteSession = (id: bigint) => {
    deleteSession(id, {
      onSuccess: () => toast.success("Session deleted"),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to delete session",
        ),
    });
  };

  // Auth/loading guard
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-8">
          <Card
            className="max-w-md w-full text-center p-8"
            data-ocid="admin.card"
          >
            <ShieldAlert className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl mb-2">
              Authentication Required
            </h2>
            <p className="text-muted-foreground">
              Please sign in to access the admin panel.
            </p>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main
          className="flex-1 flex items-center justify-center p-8"
          data-ocid="admin.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return <ClaimAdminPanel />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 py-10 px-6">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: "/" })}
              data-ocid="admin.secondary_button"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <div>
              <h1 className="font-display font-bold text-2xl uppercase tracking-wide">
                Admin Panel
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your event and sessions
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
            {/* Event Details Form */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Card
                className="shadow-card border border-border"
                data-ocid="admin.card"
              >
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-primary" />
                    <CardTitle className="font-display uppercase tracking-wide text-sm">
                      Event Details
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {eventLoading ? (
                    <div className="space-y-3" data-ocid="admin.loading_state">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  ) : (
                    <>
                      <div>
                        <Label htmlFor="ev-name">Event Name</Label>
                        <Input
                          id="ev-name"
                          value={eventForm.name}
                          onChange={(e) =>
                            setEventForm((f) => ({
                              ...f,
                              name: e.target.value,
                            }))
                          }
                          placeholder="TechForward 2026 Summit"
                          data-ocid="admin.event.input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ev-date">Date</Label>
                        <Input
                          id="ev-date"
                          value={eventForm.date}
                          onChange={(e) =>
                            setEventForm((f) => ({
                              ...f,
                              date: e.target.value,
                            }))
                          }
                          placeholder="April 15\u201317, 2026"
                          data-ocid="admin.event.input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ev-desc">Description</Label>
                        <Textarea
                          id="ev-desc"
                          value={eventForm.description}
                          onChange={(e) =>
                            setEventForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Describe your event..."
                          rows={3}
                          data-ocid="admin.event.textarea"
                        />
                      </div>
                      <Button
                        className="w-full"
                        onClick={handleUpdateEvent}
                        disabled={updatingEvent}
                        data-ocid="admin.event.submit_button"
                      >
                        {updatingEvent ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : null}
                        {updatingEvent ? "Saving..." : "Update Event"}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Sessions Management */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="shadow-card border border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      <CardTitle className="font-display uppercase tracking-wide text-sm">
                        Sessions
                      </CardTitle>
                      {sessions && (
                        <Badge variant="secondary" className="text-xs">
                          {sessions.length}
                        </Badge>
                      )}
                    </div>
                    <Dialog
                      open={addDialogOpen}
                      onOpenChange={setAddDialogOpen}
                    >
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          data-ocid="admin.session.open_modal_button"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add Session
                        </Button>
                      </DialogTrigger>
                      <DialogContent data-ocid="admin.session.dialog">
                        <DialogHeader>
                          <DialogTitle className="font-display">
                            Add New Session
                          </DialogTitle>
                        </DialogHeader>
                        <SessionForm
                          initial={EMPTY_SESSION}
                          onSubmit={handleCreateSession}
                          isPending={creatingSession}
                          onClose={() => setAddDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {sessionsLoading ? (
                    <div className="space-y-3" data-ocid="admin.loading_state">
                      {SKELETON_ADMIN.map((id) => (
                        <Skeleton key={id} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : !sessions || sessions.length === 0 ? (
                    <div
                      className="text-center py-10"
                      data-ocid="admin.empty_state"
                    >
                      <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="font-medium text-muted-foreground">
                        No sessions yet.
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Click &quot;Add Session&quot; to create the first one.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3" data-ocid="admin.table">
                      {sessions.map((session, i) => (
                        <div
                          key={String(session.id)}
                          className="flex items-start justify-between gap-3 p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                          data-ocid={`admin.session.item.${i + 1}`}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-foreground truncate">
                              {session.title}
                            </p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mic2 className="w-3 h-3" />
                                {session.speaker}
                              </span>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {session.startTime} &ndash; {session.endTime}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <EditSessionDialog
                              session={session}
                              onUpdate={handleUpdateSession}
                              isPending={updatingSession}
                            />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  data-ocid={`admin.session.delete_button.${i + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent data-ocid="admin.session.dialog">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Session
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete &quot;
                                    {session.title}&quot;? This action cannot be
                                    undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel data-ocid="admin.session.cancel_button">
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteSession(session.id)
                                    }
                                    disabled={deletingSession}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    data-ocid="admin.session.confirm_button"
                                  >
                                    {deletingSession ? (
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : null}
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
