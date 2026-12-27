# Official Airzone logo

The website shows **one logo only: Airzone Logistics** (owner's brief, 27 Dec 2026). The Airzone
Group and Airzone Travel & Tourism names remain as text, but neither has a logo on the website. Do
not add a second logo, and do not redraw, recolour or crop this one.

| | |
| --- | --- |
| Source file | `attached_assets/airzone_logistics_logo_2026.png` (1024 × 1024, supplied by the owner) |
| Website files | `artifacts/airzone-group/public/assets/brand/`, all with `v3` in the name |
| Component | `src/components/brand/BrandLogo.tsx` (the only place that shows the logo) |

The artwork has white lettering, so it always sits on its own navy background, never on a white
plate. In the header it hangs from the bar on a navy plate (`.az-brand-plate`).

`scripts/prepare-brand-assets.py` makes every file from the source by trimming the outer margin
evenly, resizing in proportion and converting the format. Nothing is traced or retyped.

| File | Use |
| --- | --- |
| `airzone-logo-v3-160/320/640.webp` | Logo on the pages |
| `airzone-logo-v3-1024.png` | Structured data for search engines |
| `favicon-v3-*.png`, `favicon-v3.ico`, `/favicon.ico`, `apple-touch-icon-v3.png` | Browser tab and phone home screen |
| `icon-v3-192/512.png`, `icon-v3-maskable-512.png` | Installed web app |
| `social-share-v3.png` (1200 × 630) | Preview when a link is shared |

To regenerate them:

```
pip install pillow
python scripts/prepare-brand-assets.py
```

If the logo ever changes, raise the version in the script and in the file names, so browsers do
not keep showing the old one. Google decides when to refresh the icon in search results.

The earlier Group, Travel and Logistics artwork is kept in `attached_assets/` and in the Git
history, but nothing on the website uses it. The trailer and the vest in two service photos carry
the current logo; `python scripts/rebrand-service-covers.py` rebuilds those photos.

`pnpm run qa:site` checks every page for the logo, its proportions and any other logo.
