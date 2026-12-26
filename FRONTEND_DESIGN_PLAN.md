# SecurePixel Frontend Design Plan

## 1. Product Direction

SecurePixel should feel like a serious creative-protection tool, not a generic SaaS landing page. The frontend should communicate trust, technical depth, and ease of use while making the core workflow obvious: upload an image, secure it, store proof of ownership, and detect copied or derivative images.

Primary product promise:

- Protect original images with invisible watermarking.
- Preserve ownership metadata in a secure backend.
- Detect duplicates through layered AI-assisted analysis.
- Give creators a clean dashboard for managing secured images.

Target users:

- Digital artists.
- Photographers.
- Designers.
- Content creators.
- Small studios.
- Developers evaluating the open-source project.

Experience principles:

- Minimal but not empty.
- Technical but not intimidating.
- Fast to understand within the first viewport.
- Calm, precise, and trustworthy.
- Premium visual polish without visual noise.

## 2. Visual Identity

Suggested brand feel:

- Modern security product.
- Creative-tool clarity.
- Subtle AI/vision-system cues.
- Dark-on-light primary interface with restrained dark sections.

Avoid:

- Generic purple gradient SaaS look.
- Overly playful mascot-driven design.
- Heavy glassmorphism.
- Huge marketing cards everywhere.
- Decorative blobs/orbs.
- Dense cyberpunk visuals that reduce readability.

Recommended palette:

- Background: near-white `#F7F8FA`
- Surface: `#FFFFFF`
- Primary text: `#111827`
- Secondary text: `#4B5563`
- Border: `#E5E7EB`
- Primary accent: deep teal `#0F766E`
- Secondary accent: electric blue `#2563EB`
- Risk/warning: amber `#D97706`
- Error: red `#DC2626`
- Success: green `#16A34A`
- Dark section: graphite `#111827`

Color use:

- Use teal for primary ownership/protection actions.
- Use blue for AI/vector/detection highlights.
- Use amber only for warnings, unverified status, or uncertain matches.
- Keep large background areas neutral.

## 3. Typography

Use a clean, modern sans-serif with excellent UI legibility.

Recommended font options:

- Inter
- Geist
- IBM Plex Sans
- Manrope

Type scale:

- Hero headline: 48-64px desktop, 34-40px mobile.
- Page titles: 32-40px desktop, 28-32px mobile.
- Section headings: 24-30px.
- Card titles: 16-18px.
- Body text: 15-16px.
- Metadata/captions: 12-13px.

Typography rules:

- No negative letter spacing.
- Use high contrast for primary text.
- Keep line length around 60-75 characters for explanatory content.
- Avoid oversized typography inside dashboards and tool panels.
- Use numeric tabular alignment for stats, scores, and quotas.

## 4. Layout System

Global layout:

- Max content width: 1180-1240px.
- Page horizontal padding: 20px mobile, 32px tablet, 48px desktop.
- Section spacing: 72-96px desktop, 48-64px mobile.
- Border radius: 6-8px for cards and panels.
- Avoid nested cards.

Grid:

- Landing page: 12-column desktop grid.
- Dashboard: sidebar + main content grid.
- Image library: responsive grid with dense but readable cards.
- Detection results: split layout with candidate image and match evidence.

Responsive behavior:

- Mobile nav collapses to a sheet/drawer.
- Dashboard actions become bottom action bar or stacked controls.
- Image cards should maintain stable aspect ratios.
- Detection comparison stacks vertically on mobile.

## 5. Landing Page Structure

The landing page should show the product immediately. The first viewport should not be only abstract copy.

Hero goals:

- Show SecurePixel as an image ownership and duplicate-detection platform.
- Include a realistic product preview or interactive mock panel.
- Make the upload/detect workflow visible.
- Give contributors and users a clear path.

Hero content:

- H1: "SecurePixel"
- Supporting copy: "Open-source image ownership protection with invisible watermarking, perceptual hashing, and CLIP-powered duplicate detection."
- Primary CTA: "Try the workflow"
- Secondary CTA: "View architecture"

Hero visual:

- A full-width product-style interface preview, not a floating decorative blob.
- Show an image moving through three stages:
  1. Original uploaded.
  2. Secured derivative generated.
  3. Duplicate detection result.
- Include small labels for watermark, pHash, CLIP vector, and ownership record.

Landing sections:

1. Hero with product preview.
2. "How it works" flow with upload, secure, detect.
3. Layered detection explanation.
4. Creator dashboard preview.
5. Open-source architecture section.
6. Security and trust section.
7. Contributor/developer section.
8. Final CTA.

Landing page tone:

- Short, concrete, technical copy.
- Avoid exaggerated claims.
- Make the architecture visible as a strength.

## 6. Core App Screens

### 6.1 Authentication

Screens:

- Signup.
- OTP verification.
- Signin.
- Profile update.

Design:

- Centered narrow form on neutral background.
- Clear password rules.
- OTP input with 6 individual slots.
- Calm error states.
- Loading state on submit.

States:

- Invalid email/password.
- Unverified account.
- OTP expired.
- OTP resend cooldown.
- Refresh/session expired.

### 6.2 Dashboard Home

Purpose:

- Show the user's ownership inventory and recent detection activity.

Key components:

- Summary metrics:
  - Images protected.
  - Detections run.
  - Duplicates found.
  - Remaining processing quota.
- Recent secured images.
- Recent detection results.
- Primary actions:
  - Upload image.
  - Detect duplicate.

Design:

- Quiet operational dashboard.
- Dense but not cramped.
- Use tables/lists where scanning matters.

### 6.3 Upload Workflow

Flow:

1. Drag/drop or choose image.
2. Preview selected image.
3. Validate file type and size.
4. Submit upload.
5. Show processing states.
6. Display original URL, secured URL, pHash, dimensions, and image id.

Processing steps:

- Upload received.
- AI processing.
- Watermark embedded.
- Cloudinary assets stored.
- Ownership record saved.
- Vector index synced.

UI details:

- Use a stepper with clear progress.
- Show skeleton preview while image loads.
- Surface failures precisely:
  - AI unavailable.
  - Storage failed.
  - Database save failed.
  - Vector sync delayed.

### 6.4 Image Library

Purpose:

- Let users browse and manage secured images.

Views:

- Grid view for visual browsing.
- Table view for metadata-heavy management.

Card content:

- Secured image thumbnail.
- Upload date.
- pHash.
- Image id short display.
- Quick actions:
  - Copy secured URL.
  - View details.
  - Delete.

Details panel:

- Original image.
- Secured image.
- Ownership metadata.
- Detection readiness.
- Cloudinary URLs.
- Vector sync state if available in future.

### 6.5 Detection Workflow

Flow:

1. Upload candidate image.
2. Preview candidate.
3. Run detection.
4. Show layered result.

Result types:

- Own registered image.
- Duplicate detected by watermark.
- Duplicate detected by pHash.
- Suspected derivative by CLIP vector.
- No duplicate found.

Result layout:

- Left: candidate image.
- Right: result summary.
- Below: evidence stack by layer.

Evidence cards:

- Layer 1: Watermark
  - status: matched / not found / malformed.
  - confidence: 100% when matched.
- Layer 2: pHash
  - status: match / no match.
  - threshold: Hamming distance <= 5.
- Layer 3: CLIP vector
  - status: high / medium / low.
  - similarity score.
  - match type.

Design:

- Use color carefully:
  - Green for owned/safe.
  - Amber for suspected derivative.
  - Red for duplicate.
  - Gray for no evidence.

### 6.6 Profile

Fields:

- Profile photo URL.
- X handle.
- Instagram handle.

Design:

- Simple profile form.
- Inline validation.
- Preview card.

## 7. Navigation Model

Primary navigation:

- Dashboard.
- Upload.
- Detect.
- Library.
- Profile.

Secondary:

- Docs.
- Architecture.
- GitHub.

Logged-out navigation:

- Product.
- How it works.
- Architecture.
- Contribute.
- Sign in.

Logged-in navigation:

- App sidebar or top nav.
- User menu with profile and sign out.

## 8. Component System

Core components:

- Button.
- Icon button.
- Input.
- File dropzone.
- OTP input.
- Toast.
- Dialog.
- Drawer.
- Tabs.
- Badge.
- Progress stepper.
- Image card.
- Evidence card.
- Metric tile.
- Empty state.
- Error state.
- Loading skeleton.
- Confirmation dialog.

Button rules:

- Primary button for main workflow action.
- Secondary button for neutral actions.
- Destructive button only for delete.
- Icon buttons should use lucide icons.

Icons:

- Upload.
- Search.
- Shield.
- Fingerprint.
- Image.
- Database.
- Lock.
- Key.
- Refresh.
- Trash.
- Copy.
- External link.
- Check.
- Alert triangle.

## 9. Animation and Motion

Motion should support comprehension, not decorate the app.

Recommended animation patterns:

- Page transitions: subtle fade + 8px vertical movement.
- Upload dropzone: border/accent transition on drag.
- Processing stepper: sequential activation.
- Detection result: layers reveal one by one.
- Toasts: slide/fade.
- Dialogs: short scale/fade.
- Image cards: subtle hover elevation and action reveal.

Timing:

- Micro-interactions: 120-180ms.
- Page/section transitions: 200-300ms.
- Processing reveal: 250-400ms per group.

Avoid:

- Long loading animations.
- Constantly moving backgrounds.
- Overuse of parallax.
- Animations that shift layout.

## 10. Modern Landing Page Visual Ideas

Hero visual concept:

- A realistic dashboard preview with an image protection timeline.
- Three columns:
  - Original.
  - Secured.
  - Detection.
- Thin connector lines between stages.
- Small technical chips:
  - `SPXL watermark`
  - `pHash`
  - `CLIP embedding`
  - `Postgres ownership`
  - `Vector search`

Architecture preview:

- Mini Mermaid-like system diagram rendered as styled blocks.
- Show Express, FastAPI, Postgres, Redis, Cloudinary, Upstash.
- Keep it readable and compact.

Layered detection visual:

- Vertical evidence ladder:
  - Watermark: deterministic.
  - pHash: near duplicate.
  - CLIP: semantic derivative.

Open-source section:

- Show repository-focused copy.
- Include architecture-first messaging.
- Link to GitHub when available.

## 11. Accessibility

Baseline requirements:

- Keyboard navigable forms and dialogs.
- Visible focus rings.
- Labels for every input.
- `aria-live` for upload/detection status.
- Sufficient color contrast.
- Do not rely on color alone for detection outcomes.
- Alt text for previews where possible.
- Reduced motion support.

Reduced motion behavior:

- Disable page transitions.
- Disable sequential reveal animations.
- Keep progress/state changes instant.

## 12. Frontend Architecture Recommendation

Recommended stack:

- React + TypeScript.
- Vite or Next.js depending on routing/deployment preference.
- Tailwind CSS for styling.
- shadcn/ui or Radix primitives for accessible UI.
- lucide-react for icons.
- TanStack Query for API data fetching.
- React Hook Form + Zod for forms.
- Framer Motion for restrained animation.

API integration:

- Access token stored in memory or a safe client auth store.
- Refresh token handled by HttpOnly cookie.
- API client should retry refresh once on 401.
- Multipart upload APIs should show progress if possible.
- Detection/upload requests need clear timeout/error handling.

State boundaries:

- Server state: TanStack Query.
- Form state: React Hook Form.
- UI state: local component state or small store.
- Auth state: dedicated provider with access token lifecycle.

## 13. Frontend Routes

Suggested routes:

- `/`
  - Landing page.
- `/signin`
  - Sign in.
- `/signup`
  - Signup.
- `/verify-otp`
  - OTP verification.
- `/app`
  - Dashboard.
- `/app/upload`
  - Upload workflow.
- `/app/detect`
  - Detection workflow.
- `/app/library`
  - Image library.
- `/app/images/:id`
  - Image details.
- `/app/profile`
  - Profile settings.
- `/architecture`
  - Public architecture page or docs-style explanation.

## 14. Copywriting Guidelines

Voice:

- Clear.
- Precise.
- Builder-friendly.
- Trustworthy.

Avoid:

- "Military-grade."
- "Unbreakable."
- "100% AI-proof."
- "Guaranteed copyright protection."

Use:

- "Invisible watermarking."
- "Layered duplicate detection."
- "Ownership metadata."
- "Semantic similarity."
- "Open-source architecture."

Example landing copy:

- "Protect images with invisible ownership markers and layered duplicate detection."
- "SecurePixel combines watermarking, perceptual hashing, and CLIP embeddings to help identify copied or derivative images."
- "PostgreSQL stores ownership truth; vector search stays derived and repairable."

## 15. Empty, Loading, and Error States

Empty states:

- No images yet:
  - "Upload your first image to create a secured derivative."
- No detections yet:
  - "Run a detection to compare a candidate image against your protected library."

Loading states:

- Skeleton cards for library.
- Progress stepper for upload/detection.
- Button spinner for form submit.

Error states:

- Authentication error:
  - "Your session expired. Please sign in again."
- AI unavailable:
  - "Image processing is temporarily unavailable. Try again in a moment."
- Upload error:
  - "We could not finish securing this image."
- Detection error:
  - "Detection failed before a reliable result could be produced."

## 16. Implementation Phases

Phase 1: Foundation

- Choose framework.
- Set up routing.
- Define design tokens.
- Build component primitives.
- Build API client.
- Build auth provider.

Phase 2: Auth

- Signup.
- OTP verification.
- Signin.
- Refresh handling.
- Signout.
- Protected routes.

Phase 3: Core Product

- Upload workflow.
- Image library.
- Detection workflow.
- Detection result UI.
- Profile settings.

Phase 4: Landing and Docs

- Modern landing page.
- Architecture section.
- Open-source contributor section.
- Security/trust section.

Phase 5: Polish

- Animations.
- Responsive QA.
- Accessibility QA.
- Empty/error states.
- Performance tuning.

Phase 6: Production Readiness

- E2E tests.
- API error normalization.
- Observability hooks.
- Analytics events if needed.
- Deployment configuration.

## 17. Design QA Checklist

Before shipping:

- All pages work at mobile, tablet, and desktop sizes.
- Text never overflows buttons, cards, or panels.
- Image cards have stable aspect ratios.
- Forms have visible labels and errors.
- Keyboard navigation works.
- Focus states are visible.
- Reduced motion mode is respected.
- Upload and detection failures are understandable.
- Landing page first viewport clearly shows what SecurePixel does.
- Dashboard feels operational, not like a marketing page.
- Colors are not dominated by a single hue.
- No secrets or backend internals are exposed in frontend logs.

## 18. Open Questions to Refine Later

- Should the first frontend version be a pure app or a combined landing page plus app? -> landing page+combined app
- Should the app use Next.js for easier public docs pages or Vite for simpler SPA development?->Next.js
- Should image details expose raw pHash and image IDs to normal users or only developer mode?->Maybe will think about it
- Should detection results be persisted in a future backend table?-> Not for now
- Should vector sync status be exposed in the UI after adding a backend outbox?-> Yes
- Should the landing page include a live demo upload or a static product mock first?->Static Product mock
- Should the frontend support anonymous detection previews or require auth for everything?->Auth for everything except landing page
