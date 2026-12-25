export function postsUnavailable() {
  return Response.json(
    { error: "Community posts are temporarily unavailable. Please try again shortly." },
    { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "15" } },
  );
}
