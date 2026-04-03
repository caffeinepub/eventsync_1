import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Clock, Download, Eye, Mic2 } from "lucide-react";
import type { Ticket } from "../backend";
import QRCodeDisplay from "./QRCodeDisplay";

interface TicketCardProps {
  ticket: Ticket;
}

export default function TicketCard({ ticket }: TicketCardProps) {
  const qrData = `TICKET:${ticket.ticketId}:SESSION:${ticket.sessionId}:${ticket.eventName}`;

  const handleDownload = () => {
    const canvas = document.querySelector(
      `[data-ticket-id="${ticket.ticketId}"] canvas`,
    ) as HTMLCanvasElement | null;
    if (canvas) {
      const link = document.createElement("a");
      link.download = `ticket-${ticket.ticketId}-${ticket.sessionTitle.replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <Card
      className="overflow-hidden border border-border shadow-card"
      data-ticket-id={String(ticket.ticketId)}
      data-ocid="tickets.item.1"
    >
      {/* Ticket header stripe */}
      <div className="h-2 bg-primary" />

      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {/* QR Code */}
          <div className="flex-shrink-0 p-3 bg-white border border-border rounded-lg shadow-xs">
            <QRCodeDisplay data={qrData} size={140} />
          </div>

          {/* Ticket info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-display font-bold text-base text-foreground leading-tight">
                {ticket.sessionTitle}
              </h3>
              <Badge variant="secondary" className="shrink-0 text-xs">
                #{String(ticket.ticketId)}
              </Badge>
            </div>

            <p className="text-sm font-semibold text-primary mb-3">
              {ticket.eventName}
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mic2 className="w-3.5 h-3.5 shrink-0" />
                <span>{ticket.speaker}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span>{ticket.eventDate}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono text-xs">
                  Session ID: {String(ticket.sessionId)}
                </span>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                data-ocid="tickets.item.1"
              >
                <Eye className="w-3.5 h-3.5 mr-1" />
                View Ticket
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={handleDownload}
                data-ocid="tickets.item.1"
              >
                <Download className="w-3.5 h-3.5 mr-1" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
