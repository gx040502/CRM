export enum DealStatus {
  NEW = "New",
  CONTACTED = "Contacted",
  INTERESTED = "Interested",
  QUALIFIED = "Qualified",
  FOLLOW_UP = "Follow Up",
  MEETING_PRESENTATION = "Meeting & Presentation",
  DEMO_POC = "Demo / POC",
  PROPOSAL_SENT = "Proposal Sent",
  NEGOTIATION = "Negotiation",
  WON = "Won",
  LOST = "Lost",
  DELAYED = "Delayed",
}

export enum ACTIVE_STATUS {
    "QUALIFIED"="QUALIFIED",
    "FOLLOW_UP"="FOLLOW_UP",
    "MEETING_PRESENTATION"="MEETING_PRESENTATION",
    "DEMO_POC"="DEMO_POC",
    "PROPOSAL_SENT"="PROPOSAL_SENT",
    "NEGOTIATION"="NEGOTIATION",
};

export enum NON_ACTIVE_STATUS{
    "NEW"="NEW",
    "CONTACTED"="CONTACTED",
    "INTERESTED"="INTERESTED",
    "DELAYED"="DELAYED",
    "LOST"="LOST",
};
