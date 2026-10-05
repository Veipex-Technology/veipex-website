export type RegisterableBlogPost = {
  is_event?: boolean | number | string | null;
  is_owned_by_us?: boolean | number | string | null;
  isOwnedByUs?: boolean | null;
  isEvent?: boolean | null;
  eventDate?: string | null;
  event_date?: string | null;
};

function isChecked(value: RegisterableBlogPost["is_event"]) {
  return (
    value === true ||
    value === 1 ||
    (typeof value === "string" &&
      ["1", "true", "yes", "on"].includes(value.toLowerCase()))
  );
}

export function canRegister(post: RegisterableBlogPost): boolean {
  if (
    !(post.isEvent ?? isChecked(post.is_event)) ||
    !(post.isOwnedByUs ?? isChecked(post.is_owned_by_us))
  )
    return false;
  const eventDate = post.eventDate ?? post.event_date;
  if (!eventDate) return false;
  return (
    new Date(eventDate).getTime() >=
    new Date(new Date().toDateString()).getTime()
  );
}
