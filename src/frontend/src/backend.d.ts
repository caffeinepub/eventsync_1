import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Session {
    id: bigint;
    startTime: string;
    title: string;
    endTime: string;
    description: string;
    speaker: string;
}
export interface Ticket {
    attendee: Principal;
    ticketId: bigint;
    sessionTitle: string;
    sessionId: bigint;
    speaker: string;
    eventDate: string;
    eventName: string;
}
export interface Event {
    date: string;
    name: string;
    description: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSession(session: Session): Promise<bigint>;
    deleteSession(id: bigint): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getEvent(): Promise<Event | null>;
    getMyTickets(): Promise<Array<Ticket>>;
    getMyTicketsByEvent(): Promise<Array<Ticket>>;
    getSessions(): Promise<Array<Session>>;
    getSessionsBySpeaker(speaker: string): Promise<Array<Session>>;
    getSessionsByTime(): Promise<Array<Session>>;
    initialize(adminToken: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    registerForSession(sessionId: bigint): Promise<bigint>;
    updateEvent(event: Event): Promise<void>;
    updateSession(session: Session): Promise<void>;
}
