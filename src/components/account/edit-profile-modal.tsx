import { GuestProfile } from "@/domain/entities";
import { useState } from "react";
import { LocationSearchInput } from "../search/location-search-input";
import { Modal } from "../shared/modal";
import { PhoneInput } from "../shared/phone-input";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

const labelClass = "text-xs font-semibold text-muted-foreground";

export const EditProfileDialog = ({
  profile,
  open,
  onOpenChange,
  onSave,
  error,
}: {
  profile: GuestProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Persists the edits. Return (or resolve to) `false` to keep the dialog open,
   * e.g. when the request failed; anything else closes it.
   */
  onSave: (
    updated: Partial<GuestProfile>,
  ) => void | boolean | Promise<void | boolean>;
  /** Error from the last save attempt, shown above the actions. */
  error?: string | null;
}) => {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone,
    bio: profile.bio,
    location: profile.location,
  });

  async function handleSave() {
    setSaving(true);
    try {
      const result = await onSave(form);
      if (result !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange} className="max-w-md">
      <Modal.Header>Edit Profile</Modal.Header>
      <Modal.Body>
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="firstName" className={labelClass}>
                First name
              </Label>
              <Input
                id="firstName"
                value={form.firstName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, firstName: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName" className={labelClass}>
                Last name
              </Label>
              <Input
                id="lastName"
                value={form.lastName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, lastName: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className={labelClass}>
              Phone number
            </Label>
            <PhoneInput
              id="phone"
              value={form.phone}
              onChange={(phone) => setForm((f) => ({ ...f, phone }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location" className={labelClass}>
              Location
            </Label>
            <LocationSearchInput
              value={form.location}
              onChange={(location) => setForm((f) => ({ ...f, location }))}
              onSelect={(location) => setForm((f) => ({ ...f, location }))}
              onClear={() => setForm((f) => ({ ...f, location: "" }))}
              placeholder="City, Country"
              inputClassName="rounded-md"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio" className={labelClass}>
              Bio
            </Label>
            <Textarea
              id="bio"
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              className="resize-none"
              rows={3}
              placeholder="Tell hosts a little about yourself..."
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        {error && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            className="flex-1 rounded-lg"
            size="lg"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="flex-1 rounded-lg"
            size="lg"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};
