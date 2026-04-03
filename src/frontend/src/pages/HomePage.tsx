import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle,
  Clock,
  Loader2,
  LogIn,
  Mic2,
  Ticket,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Session } from "../backend";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import TicketCard from "../components/TicketCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetEvent,
  useGetMyTickets,
  useGetSessions,
  useRegisterForSession,
} from "../hooks/useQueries";

const SAMPLE_SPEAKERS = [
  {
    name: "Dr. Sarah Chen",
    role: "AI Research Lead, TechCorp",
    topic: "Future of Generative AI",
    initials: "SC",
    color: "from-blue-500 to-indigo-600",
  },
  {
    name: "Marcus Johnson",
    role: "CTO, BlockChain Ventures",
    topic: "Web3 & Decentralized Apps",
    initials: "MJ",
    color: "from-violet-500 to-purple-600",
  },
  {
    name: "Priya Kapoor",
    role: "Principal Engineer, CloudScale",
    topic: "Cloud-Native Architecture",
    initials: "PK",
    color: "from-emerald-500 to-teal-600",
  },
  {
    name: "Alex Rivera",
    role: "Product Lead, DesignFirst",
    topic: "UX in the Age of AI",
    initials: "AR",
    color: "from-orange-500 to-amber-600",
  },
];

const QR_PATTERN = [0, 1, 4, 6, 9, 10, 13, 15];
const QR_CELLS = Array.from({ length: 16 }, (_, i) => ({
  id: `qr-cell-${i}`,
  filled: QR_PATTERN.includes(i),
}));

const SKELETON_SCHEDULE = ["sk-s-1", "sk-s-2", "sk-s-3", "sk-s-4", "sk-s-5"];
const SKELETON_TICKETS = ["sk-t-1", "sk-t-2"];

function SessionRow({ session, index }: { session: Session; index: number }) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { mutate: register, isPending } = useRegisterForSession();
  const [registered, setRegistered] = useState(false);

  const handleRegister = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to register for sessions", {
        action: {
          label: "Sign In",
          onClick: login,
        },
      });
      return;
    }
    register(session.id, {
      onSuccess: () => {
        setRegistered(true);
        toast.success(
          `Registered for "${session.title}"! Check your tickets below.`,
        );
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : "Registration failed");
      },
    });
  };

  return (
    <tr
      className="border-b border-border hover:bg-muted/40 transition-colors"
      data-ocid={`schedule.item.${index + 1}`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5 text-sm font-mono text-muted-foreground">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          {session.startTime} &ndash; {session.endTime}
        </div>
      </td>
      <td className="px-4 py-3">
        <div>
          <p className="font-semibold text-sm text-foreground">
            {session.title}
          </p>
          {session.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {session.description}
            </p>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Mic2 className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="text-sm font-medium">{session.speaker}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        {registered ? (
          <Badge
            variant="secondary"
            className="gap-1 text-xs bg-green-100 text-green-700"
          >
            <CheckCircle className="w-3 h-3" />
            Registered
          </Badge>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleRegister}
            disabled={isPending}
            className="text-xs h-7 px-3 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            data-ocid={`schedule.item.${index + 1}`}
          >
            {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
            {isPending ? "..." : "Register"}
          </Button>
        )}
      </td>
    </tr>
  );
}

export default function HomePage() {
  const { data: event, isLoading: eventLoading } = useGetEvent();
  const { data: sessions, isLoading: sessionsLoading } = useGetSessions();
  const { data: tickets, isLoading: ticketsLoading } = useGetMyTickets();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const displayEvent = event ?? {
    name: "TechForward 2026 Summit",
    date: "April 15\u201317, 2026",
    description:
      "Three days of cutting-edge talks on AI, Web3, cloud architecture, and product design \u2014 bringing together the brightest minds in tech.",
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge
                variant="secondary"
                className="mb-4 text-primary border-primary/20 bg-primary/10 font-medium"
              >
                <Zap className="w-3 h-3 mr-1" />
                {displayEvent.date}
              </Badge>
              <h1 className="font-display font-extrabold text-4xl md:text-5xl text-foreground uppercase tracking-tight leading-tight mb-4">
                {eventLoading ? (
                  <Skeleton className="h-12 w-80" />
                ) : (
                  displayEvent.name
                )}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {eventLoading ? (
                  <Skeleton className="h-6 w-full" />
                ) : (
                  displayEvent.description
                )}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  asChild
                  className="font-semibold"
                  data-ocid="hero.primary_button"
                >
                  <a href="#schedule">
                    View Schedule
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="font-semibold border-2"
                  data-ocid="hero.secondary_button"
                >
                  <a href="#tickets">
                    <Ticket className="w-4 h-4 mr-2" />
                    Get Tickets
                  </a>
                </Button>
              </div>

              {/* Stats */}
              <div className="flex gap-6 mt-10">
                {[
                  { icon: Users, label: "Attendees", value: "1,200+" },
                  { icon: Mic2, label: "Speakers", value: "40+" },
                  { icon: CalendarDays, label: "Sessions", value: "3 Days" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-foreground">
                        {value}
                      </p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right column: illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-elevated">
                <img
                  src="/assets/generated/hero-conference.dim_600x450.png"
                  alt="Conference illustration"
                  className="w-full h-auto object-cover"
                />
                {/* QR badge overlay */}
                <div className="absolute bottom-4 right-4 bg-white rounded-xl p-3 shadow-elevated border border-border">
                  <div className="text-xs font-semibold text-foreground mb-1">
                    Your Ticket
                  </div>
                  <div className="w-16 h-16 bg-foreground/5 rounded grid grid-cols-4 gap-0.5 p-1">
                    {QR_CELLS.map(({ id, filled }) => (
                      <div
                        key={id}
                        className="rounded-sm"
                        style={{
                          backgroundColor: filled
                            ? "oklch(var(--foreground))"
                            : "transparent",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Schedule + Tickets Section */}
      <section className="py-12 px-6" id="schedule">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
            {/* Schedule Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
            >
              <Card className="shadow-card border border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-primary" />
                    <CardTitle className="font-display uppercase tracking-wide text-base">
                      Event Timetable
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {sessionsLoading ? (
                    <div
                      className="p-6 space-y-3"
                      data-ocid="schedule.loading_state"
                    >
                      {SKELETON_SCHEDULE.map((id) => (
                        <Skeleton key={id} className="h-12 w-full" />
                      ))}
                    </div>
                  ) : !sessions || sessions.length === 0 ? (
                    <div
                      className="p-8 text-center"
                      data-ocid="schedule.empty_state"
                    >
                      <CalendarDays className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">
                        No sessions scheduled yet.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Check back soon for the full timetable.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full" data-ocid="schedule.table">
                        <thead>
                          <tr className="bg-muted/60 border-b border-border">
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Time
                            </th>
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Session
                            </th>
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Speaker
                            </th>
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Register
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sessions.map((session, index) => (
                            <SessionRow
                              key={String(session.id)}
                              session={session}
                              index={index}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* My Tickets */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              id="tickets"
            >
              <Card className="shadow-card border border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-primary" />
                    <CardTitle className="font-display uppercase tracking-wide text-base">
                      My Tickets &amp; Registration
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {!isAuthenticated ? (
                    <div
                      className="text-center py-6"
                      data-ocid="tickets.empty_state"
                    >
                      <LogIn className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="font-medium text-foreground mb-1">
                        Sign in to view your tickets
                      </p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Register for sessions and access your QR tickets.
                      </p>
                      <Button
                        onClick={login}
                        disabled={isLoggingIn}
                        className="w-full"
                        data-ocid="tickets.primary_button"
                      >
                        {isLoggingIn ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <LogIn className="w-4 h-4 mr-2" />
                        )}
                        {isLoggingIn ? "Signing in..." : "Sign In"}
                      </Button>
                    </div>
                  ) : ticketsLoading ? (
                    <div
                      className="space-y-3"
                      data-ocid="tickets.loading_state"
                    >
                      {SKELETON_TICKETS.map((id) => (
                        <Skeleton key={id} className="h-40 w-full" />
                      ))}
                    </div>
                  ) : !tickets || tickets.length === 0 ? (
                    <div
                      className="text-center py-6"
                      data-ocid="tickets.empty_state"
                    >
                      <Ticket className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="font-medium text-foreground mb-1">
                        No tickets yet
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Register for sessions in the timetable to get your QR
                        tickets.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {tickets.map((ticket) => (
                        <TicketCard
                          key={String(ticket.ticketId)}
                          ticket={ticket}
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section className="py-12 px-6" id="speakers">
        <div className="max-w-[1200px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-10"
          >
            <h2 className="font-display font-bold text-2xl uppercase tracking-wide text-foreground mb-2">
              Featured Speakers
            </h2>
            <p className="text-muted-foreground">
              Industry leaders sharing their expertise and vision.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SAMPLE_SPEAKERS.map((speaker, i) => (
              <motion.div
                key={speaker.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                data-ocid={`speakers.item.${i + 1}`}
              >
                <Card className="shadow-card border border-border hover:shadow-elevated transition-shadow text-center p-5">
                  <div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${speaker.color} flex items-center justify-center mx-auto mb-3 text-white font-bold text-lg`}
                  >
                    {speaker.initials}
                  </div>
                  <h3 className="font-display font-bold text-sm text-foreground">
                    {speaker.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 mb-2">
                    {speaker.role}
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    <Award className="w-3 h-3 mr-1" />
                    {speaker.topic}
                  </Badge>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Link to Admin */}
      <section className="py-8 px-6 bg-muted/40">
        <div className="max-w-[1200px] mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            Are you an event organizer?{" "}
            <Link
              to="/admin"
              className="text-primary hover:underline font-medium"
              data-ocid="nav.link"
            >
              Access Admin Panel
            </Link>
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
