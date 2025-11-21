"use client";

import { ActivityLists } from "@/app/actions/activities";
import { Contact, ContactCoreRelations } from "@/app/actions/contacts";
import ActivityList from "@/components/activities/activity-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SessionUser } from "@/lib/auth";
import { formatMYRCurrency, isManagerOrAdmin } from "@/lib/utils";
import { DealStatusEnum } from "@/types/enums/deal-status";
import { CalendarCheck, Mail, Pencil, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ContactEditModal from "./contact-edit-modal";

export default function ContactDetails({
  contact,
  contactCoreRelations,
  activityList,
  companyList,
  user,
}: Readonly<{
  contact: Contact;
  contactCoreRelations: ContactCoreRelations;
  activityList: ActivityLists;
  companyList: { value: number; label: string }[];
  user: SessionUser;
}>) {
  const router = useRouter();
  const [openEditModal, setOpenEditModal] = useState(false);

  const isPrivilegedUser = isManagerOrAdmin(user.role) || user.id === contact.ownerId;
  const dealList = contactCoreRelations.deals;

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Deals</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deal</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Expected Value</TableHead>
                    <TableHead>Actual Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dealList.length > 0 ? (
                    dealList.map((deal) => (
                      <TableRow
                        key={deal.id}
                        onClick={() => router.push(`/deals/${deal.id}`)}
                        className="hover:bg-accent cursor-pointer transition-colors"
                      >
                        <TableCell>{deal.name}</TableCell>
                        <TableCell>{DealStatusEnum[deal.stage]}</TableCell>
                        <TableCell>{formatMYRCurrency(deal.expectedValue)}</TableCell>
                        <TableCell>
                          {deal.actualValue ? formatMYRCurrency(deal.actualValue) : "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        <CardDescription>No contacts found.</CardDescription>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <ActivityList
            activityList={activityList}
            userId={user.id}
            contactId={contact.id}
            showAddCommentButton={true}
          />
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="grid grid-cols-2 items-center">
              <CardTitle>Contact Info</CardTitle>
              {isPrivilegedUser && (
                <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="ml-auto">
                      <Pencil />
                      Edit
                    </Button>
                  </DialogTrigger>
                  <ContactEditModal
                    contact={contact}
                    companyList={companyList}
                    openEditModal={openEditModal}
                    setOpenEditModal={setOpenEditModal}
                  />
                </Dialog>
              )}
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <CardTitle>Name</CardTitle>
                <CardDescription>{contact.name}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Job Title</CardTitle>
                <CardDescription>{contact.jobTitle}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Company Name</CardTitle>
                <CardDescription>{contactCoreRelations.company.name}</CardDescription>
              </div>
              <Separator />
              <div className="space-y-1">
                <CardTitle>Email</CardTitle>
                <CardDescription>{contact.email}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>Phone</CardTitle>
                <CardDescription>{contact.phone ?? "NA"}</CardDescription>
              </div>
              <div className="space-y-1">
                <CardTitle>LinkedIn</CardTitle>
                <CardDescription>{contact.linkedIn ?? "NA"}</CardDescription>
              </div>
              <Separator />
              <div className="space-y-1">
                <CardTitle>Remark</CardTitle>
                <CardDescription>{contact.remark ?? "NA"}</CardDescription>
              </div>
              <Separator />
            </CardContent>
            <CardFooter className="flex w-full flex-col gap-2">
              <Button variant="outline" className="w-full">
                <Link
                  href={`https://wa.me/${contact.phone?.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-row items-center gap-2"
                >
                  <Phone className="text-green-600" />
                  WhatsApp
                </Link>
              </Button>
              <Button variant="outline" className="w-full">
                <Link
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-row items-center gap-2"
                >
                  <Mail className="text-cyan-600" />
                  Email
                </Link>
              </Button>
              <Button variant="outline" className="w-full">
                <Link
                  href={`https://teams.microsoft.com/l/meeting/new?subject=Meeting with ${encodeURIComponent(contact.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-row items-center gap-2"
                >
                  <CalendarCheck className="text-blue-600" />
                  Teams
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
