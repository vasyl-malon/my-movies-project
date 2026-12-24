# Notes never leave their owner

Notes are private in every case, including on a public profile, and the API never returns one to anyone but its owner. We chose an absolute rule over a per-note or per-profile sharing option so that people can write freely, and so that a single mistake in visibility logic cannot expose them.

## Consequences

- Responses built for other people omit the note entirely, including any sign that one exists.
- Public reviews, if ever added, must be a separate concept. Existing notes must not be made public.
