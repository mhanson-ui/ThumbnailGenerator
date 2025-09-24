# Archived Old Metadata Files

This folder contains the old metadata files that were used in previous versions of the application. These files have been archived to prevent confusion and accidental references.

## Files Archived:

### Style Definition Files:
- `generativestyles` - Original style definitions (v1)
- `generativestyles2` - Optimized style definitions (v2)
- `GenerativeStylesV3` - Current master style definitions (in root directory)

### Parameter Files:
- `v1parameters` - Style-specific parameters for v1 styles
- `v2parameters` - Style-specific parameters for v2 styles

### Backend Files:
- `app_backup.py` - Backup of previous backend version
- `app_old.py` - Old backend version
- `app_v3.py` - Temporary v3 backend version

### Documentation:
- `TEXT_TREATMENT_TESTING_GUIDE.md` - Old testing guide

## Current System:

The application now uses:
- **GenerativeStylesV3** as the single source of truth for all style definitions
- **Simplified text metadata** (Team Scores OR Highlight Description)
- **Reference images** from `backend/style_references/` for visual consistency
- **Unified backend** (`backend/app.py`) that parses GenerativeStylesV3 dynamically

## Date Archived:
September 24, 2024

## Reason for Archival:
- Consolidation to single style definition source
- Simplification of metadata system
- Prevention of confusion between old and new systems
- Clean project structure
