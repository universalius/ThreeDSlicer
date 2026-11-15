# ThreeDSlicer

ThreeDSlicer is a Windows desktop application for converting 3D mesh data into 2D SVG output for downstream fabrication workflows. The project reads mesh models, applies slicing-style geometry processing, and exports SVG layers that can be used in design, engraving, plotting, or other vector-based workflows.

## Features

- OBJ mesh import and conversion pipeline
- Geometry utilities for 3D-to-2D processing
- SVG export for generated slices and toolpaths
- WinUI-based desktop interface
- Support for Windows x86, x64, and ARM64 targets
- Test project covering the application logic

## Repository layout

```text
ThreeDSlicer/
├── src/
│   ├── ThreeDSlicer.slnx
│   ├── ThreeDSlicer/
│   ├── ThreeDSlicer.Application/
│   └── ThreeDSlicer.Tests/
├── package.json
├── .gitignore
├── .gitattributes
└── README.md
```

The solution also references sibling projects named `ObjParser` and `SvgLib`, which are expected to be available adjacent to this repository on disk.

## Requirements

- Windows 10 or Windows 11
- .NET 8 SDK
- Visual Studio 2022 with the Windows desktop workload and WinUI support
- Access to the sibling dependency projects `ObjParser` and `SvgLib` used by the solution

## Getting started

1. Clone the repository.
2. Ensure the sibling projects `ObjParser` and `SvgLib` are present next to this repository in the expected relative paths.
3. Open the solution at `src/ThreeDSlicer.slnx` in Visual Studio, or build it from the command line.

## Build

From the repository root:

```powershell
dotnet build .\src\ThreeDSlicer.slnx
```

## Run tests

```powershell
dotnet test .\src\ThreeDSlicer.Tests\ThreeDSlicer.Tests.csproj
```

## Notes

This project targets `net8.0-windows10.0.19041.0` and uses the Windows App SDK and WinUI; it is intended for Windows development environments rather than cross-platform .NET builds.

## Bugs
Hatching wrong direction after svg mirroring. The hatching direction is reversed after the SVG is mirrored. This is due to the fact that the hatching pattern is defined in the original coordinate system, and when the SVG is mirrored, the pattern is also mirrored, resulting in a reversed direction.
Pathes can overlap, and hatching overlapped also. Need to implement something similar to z-indexing for hatching, so that the hatching is applied in the correct order and does not overlap.

## Feature requests
Add for UI right panel with mesh names and checkboxes to select which meshes to include in the SVG output. This will allow users to easily control which meshes are included in the final SVG output, and will also make it easier to manage complex models with many meshes.