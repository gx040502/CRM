"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { contactsData } from "@/data/contactsData";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { ContactStatus } from "@prisma/client";
import { CirclePlus } from "lucide-react";
import { useState } from "react";

const CONTACT_STATUSES = Object.values(ContactStatus);

interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  status: ContactStatus;
  location: string;
  createdAt: Date;
  owner: any;
}

export default function Pipeline() {
  const [contacts, setContacts] = useState<Contact[]>(contactsData);
  const [activeId, setActiveId] = useState<number | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    setContacts((prev) =>
      prev.map((contact) =>
        contact.id === active.id
          ? { ...contact, status: over.id as ContactStatus }
          : contact,
      ),
    );
    setActiveId(null);
  };

  const activeContact = contacts.find((c) => c.id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveId(e.active.id as number)}
      onDragEnd={onDragEnd}
    >
      <div className="flex items-start gap-4 p-4">
        {CONTACT_STATUSES.map((status) => (
          <Column
            key={status}
            id={status}
            title={status.replace(/_/g, " ")}
            contacts={contacts.filter((c) => c.status === status)}
          />
        ))}
      </div>
      <DragOverlay>{activeContact && <ContactCard contact={activeContact} />}</DragOverlay>
    </DndContext>
  );
}

function Column({
  id,
  title,
  contacts,
}: Readonly<{
  id: ContactStatus;
  title: string;
  contacts: Contact[];
}>) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <Card ref={setNodeRef} className="min-w-[260px] shadow-none">
      <CardHeader className="flex items-center justify-between px-3">
        <CardTitle className="flex items-center gap-2 text-sm font-bold">
          {title}
          <Badge variant="outline">{contacts.length}</Badge>
        </CardTitle>
        <Button size="icon" variant="ghost">
          <CirclePlus />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 px-3 pb-4">
        {contacts.map((contact) => (
          <DraggableContact key={contact.id} contact={contact} />
        ))}
      </CardContent>
    </Card>
  );
}

function DraggableContact({ contact }: Readonly<{ contact: Contact }>) {
  const { setNodeRef, listeners, attributes, transform, isDragging } = useDraggable({
    id: contact.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.5 : 1,
      }}
      {...listeners}
      {...attributes}
    >
      <ContactCard contact={contact} />
    </div>
  );
}

function ContactCard({ contact }: Readonly<{ contact: Contact }>) {
  return (
    <Card className="cursor-grab border shadow-none active:cursor-grabbing">
      <CardContent className="space-y-1 p-3">
        <h4 className="text-sm font-semibold">{contact.name}</h4>
        <div className="text-muted-foreground space-y-0.5 text-xs">
          <div className="font-medium">{contact.jobTitle}</div>
          <div>{contact.company}</div>
          <div className="text-[10px]">{contact.location}</div>
        </div>
      </CardContent>
    </Card>
  );
}
