import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Set "mo:core/Set";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type Event = {
    name : Text;
    date : Text;
    description : Text;
  };

  type Session = {
    id : Nat;
    title : Text;
    speaker : Text;
    startTime : Text;
    endTime : Text;
    description : Text;
  };

  type Ticket = {
    ticketId : Nat;
    attendee : Principal;
    sessionId : Nat;
    sessionTitle : Text;
    speaker : Text;
    eventName : Text;
    eventDate : Text;
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextSessionId = 1;
  var nextTicketId = 1;

  var currentEvent : ?Event = null;

  let sessions = Map.empty<Nat, Session>();
  let tickets = Map.empty<Principal, List.List<Ticket>>();

  // Initialize default event
  public shared ({ caller }) func initialize(adminToken : Text) : async () {
    AccessControl.initialize(accessControlState, caller, adminToken, adminToken);
    currentEvent := ?{
      name = "Default Event";
      date = "2024-01-01";
      description = "Sample event";
    };
  };

  // Compare functions
  module Session {
    public func compare(s1 : Session, s2 : Session) : Order.Order {
      Nat.compare(s1.id, s2.id);
    };

    public func compareBySpeaker(s1 : Session, s2 : Session) : Order.Order {
      Text.compare(s1.speaker, s2.speaker);
    };

    public func compareByStartTime(s1 : Session, s2 : Session) : Order.Order {
      switch (Text.compare(s1.startTime, s2.startTime)) {
        case (#less) { #less };
        case (#greater) { #greater };
        case (#equal) { Nat.compare(s1.id, s2.id) };
      };
    };
  };

  module Ticket {
    public func compare(t1 : Ticket, t2 : Ticket) : Order.Order {
      Nat.compare(t1.ticketId, t2.ticketId);
    };

    public func compareByEventName(t1 : Ticket, t2 : Ticket) : Order.Order {
      Text.compare(t1.eventName, t2.eventName);
    };
  };

  // Event Management (Admin only)
  public shared ({ caller }) func updateEvent(event : Event) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update event");
    };
    currentEvent := ?event;
  };

  public query ({ caller }) func getEvent() : async ?Event {
    currentEvent;
  };

  // Session Management (Admin only)
  public shared ({ caller }) func createSession(session : Session) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create sessions");
    };
    let id = nextSessionId;
    nextSessionId += 1;

    let newSession : Session = {
      session with
      id;
    };
    sessions.add(id, newSession);
    id;
  };

  public shared ({ caller }) func updateSession(session : Session) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update sessions");
    };
    if (not sessions.containsKey(session.id)) {
      Runtime.trap("Session not found");
    };
    sessions.add(session.id, session);
  };

  public shared ({ caller }) func deleteSession(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete sessions");
    };
    if (not sessions.containsKey(id)) {
      Runtime.trap("Session not found");
    };
    sessions.remove(id);
  };

  // List Sessions (Public)
  public query ({ caller }) func getSessions() : async [Session] {
    sessions.values().toArray();
  };

  public query ({ caller }) func getSessionsBySpeaker(speaker : Text) : async [Session] {
    sessions.values().toArray().filter(func(session) { session.speaker == speaker });
  };

  public query ({ caller }) func getSessionsByTime() : async [Session] {
    sessions.values().toArray().sort(Session.compareByStartTime);
  };

  // Registration (Authenticated users)
  public shared ({ caller }) func registerForSession(sessionId : Nat) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can register");
    };

    switch (sessions.get(sessionId)) {
      case (null) { Runtime.trap("Session not found") };
      case (?session) {
        // Check for existing ticket
        switch (tickets.get(caller)) {
          case (null) {};
          case (?existingTickets) {
            for (ticket in existingTickets.values()) {
              if (ticket.sessionId == sessionId) {
                Runtime.trap("Already registered for this session");
              };
            };
          };
        };

        // Create ticket
        let currentEventData = switch (currentEvent) {
          case (null) { Runtime.trap("Event not found") };
          case (?event) { event };
        };

        let ticketId = nextTicketId;
        nextTicketId += 1;

        let newTicket : Ticket = {
          ticketId;
          attendee = caller;
          sessionId = session.id;
          sessionTitle = session.title;
          speaker = session.speaker;
          eventName = currentEventData.name;
          eventDate = currentEventData.date;
        };

        // Add to attendee's tickets
        let userTickets = switch (tickets.get(caller)) {
          case (null) {
            let newList = List.empty<Ticket>();
            newList;
          };
          case (?existingTickets) { existingTickets };
        };
        userTickets.add(newTicket);

        let ticketsList = List.empty<Ticket>();
        ticketsList.add(newTicket);
        tickets.add(caller, userTickets);
        ticketId;
      };
    };
  };

  // Retrieve User's Tickets (Authenticated users)
  public query ({ caller }) func getMyTickets() : async [Ticket] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can fetch tickets");
    };
    switch (tickets.get(caller)) {
      case (null) { [] };
      case (?userTickets) { userTickets.toArray() };
    };
  };

  public query ({ caller }) func getMyTicketsByEvent() : async [Ticket] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can fetch tickets");
    };
    switch (tickets.get(caller)) {
      case (null) { [] };
      case (?userTickets) {
        userTickets.toArray().sort(Ticket.compareByEventName);
      };
    };
  };
};
