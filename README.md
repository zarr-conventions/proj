# Geospatial CRS Convention for Zarr (proj)

- **UUID**: f17cb550-5864-4468-aeb7-f3180cfb622f
- **Name**: proj
- **Namespace**: `proj:`
- **Schema URL**: <https://raw.githubusercontent.com/zarr-conventions/proj/refs/tags/v0.1/schema.json>
- **Spec URL**: <https://github.com/zarr-conventions/proj/blob/v0.1/README.md>
- **Extension Maturity Classification**: Pilot
- **Owner**: @emmanuelmathot, @maxrjones

## Description

This convention defines properties that encode coordinate reference system (CRS) information for geospatial data. A CRS is a coordinate system that is related to an object, such as the Earth, by a datum (reference frame), as defined in [OGC Abstract Specification Topic 2: Referencing by coordinates](https://docs.ogc.org/as/18-005r4/18-005r4.html) (ISO 19111). All properties use the `proj:` namespace prefix and are placed at the root `attributes` level following the [Zarr Conventions Specification](https://github.com/zarr-conventions/zarr-conventions-spec).

This convention focuses solely on CRS definitions. For spatial coordinate information (bounding box, transform, shape, dimensions), compose this convention with the [`spatial` convention](https://github.com/zarr-conventions/spatial). This modular design enables:

- Use of CRS information independently for geospatial data
- Composability with other conventions such as multiscales and spatial
- Cleaner separation of concerns between coordinate systems and coordinate transformations

Examples:

- [EPSG:26711](examples/epsg26711.json)
- [EPSG:3857](examples/epsg3857.json)
- [WKT2](examples/wkt2.json)
- [Composition with multiscales](examples/multiscales.json)

## Motivation

The goals of this convention include providing:

- Simple, standardized CRS encoding without complex nested structures
- Compatibility with existing geospatial tools (GDAL, rasterio, pyproj)
- Modularity, by covering only CRS definitions and leaving spatial coordinates to other conventions
- Composability with other conventions, such as multiscales and spatial, which it extends with CRS information

## Inheritance Model

The `proj` convention follows a simple group-to-array inheritance model:

### Inheritance Rules

1. **Group-level definition** (recommended): When the `proj` convention is defined at the group level, it applies to all arrays that are direct children of that group. It does not apply to groups or arrays deeper in the hierarchy (e.g., grandchildren).
2. **Array-level override**: An array can override the group's `proj` convention with its own CRS definition. The three properties `proj:code`, `proj:wkt2` and `proj:projjson` are one CRS definition: if an array has one or more of them, none of these properties of its parent group applies to the array.

## Convention Registration

The convention must be registered in `zarr_conventions`:

```json
{
  "zarr_conventions": [
    {
      "schema_url": "https://raw.githubusercontent.com/zarr-conventions/proj/refs/tags/v0.1/schema.json",
      "spec_url": "https://github.com/zarr-conventions/proj/blob/v0.1/README.md",
      "uuid": "f17cb550-5864-4468-aeb7-f3180cfb622f",
      "name": "proj",
      "description": "Coordinate reference system information for geospatial data"
    }
  ]
}
```

The [Zarr Conventions Specification](https://github.com/zarr-conventions/zarr-conventions-spec) defines the Convention Metadata Object and how a reader identifies the convention.

## Applicable To

This convention can be used with these parts of the Zarr hierarchy:

- [x] Group
- [x] Array

## Properties

All properties use the `proj:` namespace prefix and are placed at the root `attributes` level.

|Property|Type|Description|Required|Reference|
|---|---|---|---|---|
|**proj:code**|`string`|CRS identifier in the form `authority:code` (e.g., `EPSG:4326`)|Conditional*|[proj:code](#projcode)|
|**proj:wkt2**|`string`|WKT2 (ISO 19162) CRS representation|Conditional*|[proj:wkt2](#projwkt2)|
|**proj:projjson**|`object`|PROJJSON CRS representation|Conditional*|[proj:projjson](#projprojjson)|

\* At least one of `proj:code`, `proj:wkt2`, or `proj:projjson` MUST be provided.

**Note**: For spatial coordinate information (bounding box, transform, shape, dimensions), use the [`spatial` convention](https://github.com/zarr-conventions/spatial) in composition with this convention.

### Field Details

Additional properties are allowed.

#### proj:code

CRS identifier in the form `authority:code` (e.g., `EPSG:4326`)

- **Type**: `string`
- **Required**: Conditional (see [Properties](#properties))
- **Pattern**: `^[^:]+:[^:]+$`

A CRS identifier is a string in the form `authority:code`, e.g., `EPSG:4326` or `IAU_2015:30100`, as used by the [PROJ](https://proj.org/) library. The authority is the registry that defines the CRS, and the code identifies the CRS in that registry. Different authorities may define different string formats, so the pattern only requires an authority and a code separated by a single colon. Examples of known authorities, where one can find well-known codes that software is likely to support, are listed in the following table.

| Authority Name                         | URL                                                         |
| -------------------------------------- | ----------------------------------------------------------- |
| European Petroleum Survey Group (EPSG) | <http://www.opengis.net/def/crs/EPSG> or <https://epsg.org> |
| International Astronomical Union (IAU) | <http://www.opengis.net/def/crs/IAU>                        |
| Open Geospatial Consortium (OGC)       | <http://www.opengis.net/def/crs/OGC>                        |
| Esri (ESRI)                            | <https://spatialreference.org/ref/esri/>                    |

The `proj:code` field SHOULD be omitted in the following cases:

- The data does not have a CRS, such as in the case of non-rectified imagery with Ground Control Points.
- A CRS exists, but there is no valid CRS identifier for it. In this case, the CRS should be provided in `proj:wkt2` and/or `proj:projjson`.

#### proj:wkt2

WKT2 (ISO 19162) CRS representation

- **Type**: `string`
- **Required**: Conditional (see [Properties](#properties))

The CRS of the data, as a WKT2 string conforming to ISO 19162:2019 ([OGC 18-010r11](https://docs.ogc.org/is/18-010r11/18-010r11.pdf)) or ISO 19162:2015 ([OGC 12-063r5](https://docs.ogc.org/is/12-063r5/12-063r5.html)).

Writers SHOULD use ISO 19162:2019. Readers SHOULD accept both revisions. A WKT1 string MUST NOT be used.

This field SHOULD be omitted in the following cases:

- The data does not have a CRS, such as in the case of non-rectified imagery with Ground Control Points.
- A CRS exists, but there is no valid WKT2 string for it.

#### proj:projjson

PROJJSON CRS representation

- **Type**: `object`
- **Required**: Conditional (see [Properties](#properties))

The CRS of the data, as a [PROJJSON](https://proj.org/en/stable/specifications/projjson.html) object. See the [JSON Schema](https://proj.org/schemas/v0.7/projjson.schema.json) for details.

This field SHOULD be omitted in the following cases:

- The data does not have a CRS, such as in the case of non-rectified imagery with Ground Control Points.
- A CRS exists, but there is no valid PROJJSON for it.

## Versioning and Compatibility

This convention is identified by its permanent UUID (`f17cb550-5864-4468-aeb7-f3180cfb622f`). The UUID MUST NOT change across versions.

From `v1.0`, the convention follows the compatibility rules of [Semantic Versioning](https://semver.org/), using only a major and a minor number. The `v0.x` versions were pre-stable. The version is the tag in the `schema_url` (for example, `v1.0`), which is required. The `spec_url` is optional; when it is present, its tag MUST agree with the tag in the `schema_url`. The convention does not define a separate `version` attribute. This means:

- A minor version (for example, `v1.0` to `v1.1`) only adds optional properties, or permitted values for existing properties. Data that is valid for `v1.0` stays valid, with the same meaning, for each later `v1.x` version.
- Attribute names that start with `proj:` are reserved for this convention. Writers MUST NOT use a `proj:` name that this convention does not define, so that a later minor version can define it.
- Forward compatibility is not guaranteed: data that declares `v1.1` does not validate against the `v1.0` schema, and a reader written for `v1.0` may not understand a property or value that `v1.1` adds.
- A change that makes valid data invalid, or that changes its meaning, needs a new major version.
- A tag is never moved. There is no patch number, so a correction to the text that changes no requirement is published as a new minor version.

The schema of each `v1.x` version accepts the `schema_url` and `spec_url` of that version and of each earlier `v1.x` version. It does not accept the URLs of a later version, of `v0.x`, or of another major version.

### Compatibility Guarantees

Per the Zarr Conventions Framework, this convention is safely ignorable: it changes only how data is *interpreted*, never how it is encoded or stored.

- An implementation that does not recognize this convention (by its UUID), or that encounters a newer version of it, MUST still be able to read the underlying Zarr arrays correctly.
- Implementations SHOULD gracefully handle unknown optional fields rather than failing, so that additive changes do not break existing readers.
- A reader that finds a value that it does not recognize for a `proj:` property SHOULD treat that property as unreadable and report it, rather than guess its meaning.

## Recommendations

The `proj` convention allows one or more CRS representations to be present simultaneously. The following guidance promotes interoperability across different software environments.

### For writers

- SHOULD always include `proj:wkt2`, as it is a self-contained, lossless CRS representation that requires no external database for resolution and is widely supported.
- MAY include `proj:code` alongside `proj:wkt2` when a well-known CRS identifier exists, to aid human readability and to support readers that can resolve CRS identifiers efficiently from a local database. Note that resolving a CRS identifier may require a network request or a local PROJ database, so it SHOULD NOT be the only representation provided.
- MAY additionally include `proj:projjson` for JSON-native consumers.
- When multiple representations are provided, writers are responsible for ensuring that all representations describe the same CRS. Inconsistent representations constitute a data quality error.

### For readers

- When multiple representations are present, readers may choose whichever representation best suits their environment (e.g., `proj:code` for efficiency when a local CRS database is available; `proj:wkt2` or `proj:projjson` for self-contained resolution without an external database).
- Readers are not required to validate consistency across representations. Writers bear responsibility for providing equivalent alternatives, following the principle established by the [CF Conventions](https://cfconventions.org/cf-conventions/cf-conventions.html#use-of-the-crs-well-known-text-format): *"the onus is on data producers to ensure that their property values are consistent"*.
- If a discrepancy between representations is detected, the `proj:wkt2` representation takes precedence. A discrepancy indicates a data quality issue on the writer's side. Readers SHOULD surface the inconsistency and advise users to report it to the data provider.

## Axis order

Other conventions use coordinates with the names `x` and `y` together with the CRS of this convention, for example `spatial:transform` and `spatial:bbox` of the [`spatial` convention](https://github.com/zarr-conventions/spatial). The relation between `x`, `y` and the axes of the CRS is the traditional GIS order:

- When the first axis of the CRS is a latitude or a northing and the second axis is a longitude or an easting, `x` is the second axis and `y` is the first axis.
- In all other cases, `x` is the first axis and `y` is the second axis, in the order in which the CRS definition lists them.

The direction and the unit of each axis are those of the CRS definition.

This is the mapping that GDAL applies with `OAMS_TRADITIONAL_GIS_ORDER` ([GDAL RFC 73](https://gdal.org/en/stable/development/rfc/rfc73_proj6_wkt2_srsbarn.html)) and that PROJ applies with `proj_normalize_for_visualization` (pyproj `always_xy=True`).

| CRS | Axes in the CRS definition | `x` | `y` |
| --- | --- | --- | --- |
| `EPSG:4326` | latitude, longitude | longitude | latitude |
| `EPSG:32633` | easting, northing | easting | northing |
| `EPSG:3035` | northing, easting | easting | northing |
| `EPSG:32661` | northing, easting (polar) | easting | northing |
| `EPSG:3413` | easting, northing (polar) | easting | northing |
| `EPSG:2065` | southing, westing | southing | westing |

## Examples

### Basic Usage

The `proj` convention defines only the coordinate reference system. For complete geospatial metadata, compose it with the [`spatial` convention](https://github.com/zarr-conventions/spatial):

```json
{
  "zarr_format": 3,
  "node_type": "array",
  "dimension_names": ["Y", "X"],
  "attributes": {
    "zarr_conventions": [
      {
        "schema_url": "https://raw.githubusercontent.com/zarr-conventions/proj/refs/tags/v0.1/schema.json",
        "spec_url": "https://github.com/zarr-conventions/proj/blob/v0.1/README.md",
        "uuid": "f17cb550-5864-4468-aeb7-f3180cfb622f",
        "name": "proj",
        "description": "Coordinate reference system information for geospatial data"
      },
      {
        "schema_url": "https://raw.githubusercontent.com/zarr-conventions/spatial/refs/tags/v0.1/schema.json",
        "spec_url": "https://github.com/zarr-conventions/spatial/blob/v0.1/README.md",
        "uuid": "689b58e2-cf7b-45e0-9fff-9cfc0883d6b4",
        "name": "spatial",
        "description": "Spatial coordinate information"
      }
    ],
    "proj:code": "EPSG:3857",
    "proj:wkt2": "PROJCRS[\"WGS 84 / Pseudo-Mercator\",BASEGEOGCRS[\"WGS 84\",ENSEMBLE[\"World Geodetic System 1984 ensemble\",MEMBER[\"World Geodetic System 1984 (Transit)\"],MEMBER[\"World Geodetic System 1984 (G730)\"],MEMBER[\"World Geodetic System 1984 (G873)\"],MEMBER[\"World Geodetic System 1984 (G1150)\"],MEMBER[\"World Geodetic System 1984 (G1674)\"],MEMBER[\"World Geodetic System 1984 (G1762)\"],MEMBER[\"World Geodetic System 1984 (G2139)\"],MEMBER[\"World Geodetic System 1984 (G2296)\"],ELLIPSOID[\"WGS 84\",6378137,298.257223563,LENGTHUNIT[\"metre\",1]],ENSEMBLEACCURACY[2.0]],PRIMEM[\"Greenwich\",0,ANGLEUNIT[\"degree\",0.0174532925199433]],ID[\"EPSG\",4326]],CONVERSION[\"Popular Visualisation Pseudo-Mercator\",METHOD[\"Popular Visualisation Pseudo Mercator\",ID[\"EPSG\",1024]],PARAMETER[\"Latitude of natural origin\",0,ANGLEUNIT[\"degree\",0.0174532925199433],ID[\"EPSG\",8801]],PARAMETER[\"Longitude of natural origin\",0,ANGLEUNIT[\"degree\",0.0174532925199433],ID[\"EPSG\",8802]],PARAMETER[\"False easting\",0,LENGTHUNIT[\"metre\",1],ID[\"EPSG\",8806]],PARAMETER[\"False northing\",0,LENGTHUNIT[\"metre\",1],ID[\"EPSG\",8807]]],CS[Cartesian,2],AXIS[\"easting (X)\",east,ORDER[1],LENGTHUNIT[\"metre\",1]],AXIS[\"northing (Y)\",north,ORDER[2],LENGTHUNIT[\"metre\",1]],USAGE[SCOPE[\"Web mapping and visualisation.\"],AREA[\"World between 85.06°S and 85.06°N.\"],BBOX[-85.06,-180,85.06,180]],ID[\"EPSG\",3857]]",
    "spatial:dimensions": ["Y", "X"],
    "spatial:bbox": [
      -20037508.342789244,
      -20037508.342789244,
      20037508.342789244,
      20037508.342789244
    ],
    "spatial:transform": [
      156543.03392804097,
      0.0,
      -20037508.342789244,
      0.0,
      -156543.03392804097,
      20037508.342789244
    ]
  }
}
```

See the following examples for different CRS representations:

- [examples/epsg3857.json](examples/epsg3857.json) - Web Mercator CRS, defined with a CRS identifier and WKT2
- [examples/epsg26711.json](examples/epsg26711.json) - UTM CRS, defined with a CRS identifier and WKT2
- [examples/wkt2.json](examples/wkt2.json) - UTM CRS, defined with WKT2 only

### Composability with Multiscales and Spatial

The `proj` convention can be composed with both `multiscales` and `spatial` conventions. When the resolution levels are arrays, the CRS is defined once at the group level, while spatial coordinate properties vary per resolution level. When the resolution levels are groups, each level group declares `proj` again for its own arrays (see [Inheritance Model](#inheritance-model)).

**Important:** When `spatial:transform` is present at a resolution level, it represents the **complete affine transformation** for that level. The multiscales `scale` and `translation` properties are used for **array resampling relationships** between levels, not for geospatial coordinate transformations. `spatial:transform` should be treated as the authoritative geospatial transformation, independent of the multiscales resampling parameters.

Example:

```json
{
  "zarr_format": 3,
  "node_type": "group",
  "attributes": {
      "zarr_conventions": [
        {
          "schema_url": "https://raw.githubusercontent.com/zarr-conventions/multiscales/refs/tags/v0.1/schema.json",
          "spec_url": "https://github.com/zarr-conventions/multiscales/blob/v0.1/README.md",
          "uuid": "d35379db-88df-4056-af3a-620245f8e347",
          "name": "multiscales",
          "description": "Multiscale layout of zarr datasets"
        },
        {
          "schema_url": "https://raw.githubusercontent.com/zarr-conventions/proj/refs/tags/v0.1/schema.json",
          "spec_url": "https://github.com/zarr-conventions/proj/blob/v0.1/README.md",
          "uuid": "f17cb550-5864-4468-aeb7-f3180cfb622f",
          "name": "proj",
          "description": "Coordinate reference system information for geospatial data"
        },
        {
          "schema_url": "https://raw.githubusercontent.com/zarr-conventions/spatial/refs/tags/v0.1/schema.json",
          "spec_url": "https://github.com/zarr-conventions/spatial/blob/v0.1/README.md",
          "uuid": "689b58e2-cf7b-45e0-9fff-9cfc0883d6b4",
          "name": "spatial",
          "description": "Spatial coordinate information"
        }
      ],
      "multiscales": {
        "layout": [
          {
            "asset": "r10m",
            "transform": {
              "scale": [1.0, 1.0],
              "translation": [0.0, 0.0]
            },
            "spatial:shape": [1200, 1200],
            "spatial:transform": [10.0, 0.0, 500000.0, 0.0, -10.0, 5000000.0]
          },
          {
            "asset": "r20m",
            "derived_from": "r10m",
            "transform": {
              "scale": [2.0, 2.0],
              "translation": [0.0, 0.0]
            },
            "spatial:shape": [600, 600],
            "spatial:transform": [20.0, 0.0, 500000.0, 0.0, -20.0, 5000000.0]
          }
        ]
      },
      "proj:code": "EPSG:32633",
      "proj:wkt2": "PROJCRS[\"WGS 84 / UTM zone 33N\",BASEGEOGCRS[\"WGS 84\",ENSEMBLE[\"World Geodetic System 1984 ensemble\",MEMBER[\"World Geodetic System 1984 (Transit)\"],MEMBER[\"World Geodetic System 1984 (G730)\"],MEMBER[\"World Geodetic System 1984 (G873)\"],MEMBER[\"World Geodetic System 1984 (G1150)\"],MEMBER[\"World Geodetic System 1984 (G1674)\"],MEMBER[\"World Geodetic System 1984 (G1762)\"],MEMBER[\"World Geodetic System 1984 (G2139)\"],MEMBER[\"World Geodetic System 1984 (G2296)\"],ELLIPSOID[\"WGS 84\",6378137,298.257223563,LENGTHUNIT[\"metre\",1]],ENSEMBLEACCURACY[2.0]],PRIMEM[\"Greenwich\",0,ANGLEUNIT[\"degree\",0.0174532925199433]],ID[\"EPSG\",4326]],CONVERSION[\"UTM zone 33N\",METHOD[\"Transverse Mercator\",ID[\"EPSG\",9807]],PARAMETER[\"Latitude of natural origin\",0,ANGLEUNIT[\"degree\",0.0174532925199433],ID[\"EPSG\",8801]],PARAMETER[\"Longitude of natural origin\",15,ANGLEUNIT[\"degree\",0.0174532925199433],ID[\"EPSG\",8802]],PARAMETER[\"Scale factor at natural origin\",0.9996,SCALEUNIT[\"unity\",1],ID[\"EPSG\",8805]],PARAMETER[\"False easting\",500000,LENGTHUNIT[\"metre\",1],ID[\"EPSG\",8806]],PARAMETER[\"False northing\",0,LENGTHUNIT[\"metre\",1],ID[\"EPSG\",8807]]],CS[Cartesian,2],AXIS[\"(E)\",east,ORDER[1],LENGTHUNIT[\"metre\",1]],AXIS[\"(N)\",north,ORDER[2],LENGTHUNIT[\"metre\",1]],USAGE[SCOPE[\"Navigation and medium accuracy spatial referencing.\"],AREA[\"Between 12°E and 18°E, northern hemisphere between equator and 84°N, onshore and offshore. Austria. Bosnia and Herzegovina. Cameroon. Central African Republic. Chad. Congo. Croatia. Czechia. Democratic Republic of the Congo (Zaire). Gabon. Germany. Hungary. Italy. Libya. Malta. Niger. Nigeria. Norway. Poland. San Marino. Slovakia. Slovenia. Svalbard. Sweden. Vatican City State.\"],BBOX[0,12,84,18]],ID[\"EPSG\",32633]]",
      "spatial:dimensions": ["Y", "X"],
      "spatial:bbox": [500000.0, 4988000.0, 512000.0, 5000000.0]
  }
}
```

In this example:

- The group-level `proj:code`, `proj:wkt2`, `spatial:dimensions` and `spatial:bbox` apply to the arrays that are direct children of this group. When the layout assets are arrays, these are the resolution levels.
- When the layout assets are groups, the arrays are not direct children of this group. Each of these groups then declares `proj` and `spatial` again for its own arrays.
- Each layout item has its own `spatial:shape` and `spatial:transform` specific to that resolution.
- The multiscales convention defines the relative transformations between levels via the `transform` object.
- This separation keeps CRS information (`proj`) independent from spatial coordinate information (`spatial`).

See [examples/multiscales.json](examples/multiscales.json) for a complete composability example.

## FAQ

### Why are `proj` and `spatial` separate conventions?

As explained in the [rasterio documentation](https://rasterio.readthedocs.io/en/stable/topics/georeferencing.html): "There are two parts to the georeferencing of raster datasets: the definition of the local, regional, or global system in which a raster's pixels are located; and the parameters by which pixel coordinates are transformed into coordinates in that system."

This fundamental distinction motivated the design decision ([proj issue #9](https://github.com/zarr-conventions/proj/issues/9)) to separate these concerns into two conventions:

1. **`proj`** - Defines the coordinate reference system (CRS): the "local, regional, or global system" using a CRS identifier, WKT2, or PROJJSON
2. **`spatial`** - Defines the coordinate transformation: the "parameters by which pixel coordinates are transformed" including transform matrices, bounding boxes, and dimension mappings

This separation provides several benefits:

- **Broader applicability**: Spatial transforms are useful beyond geospatial data (microscopy, medical imaging)
- **Simpler model**: CRS can be defined once at the group level while spatial coordinates vary per array
- **Cleaner conceptual model**: Each convention has a single, well-defined purpose
- **Tool interoperability**: Non-geospatial tools can use spatial coordinates without understanding CRS specifications
- **Modular composition**: Each convention can evolve independently

### Why does the `proj` convention allow inheritance from a group to direct child arrays?

The inheritance model addresses a fundamental pattern in geospatial data organization: multiple arrays (e.g., different bands, variables, or time steps) often share the same coordinate reference system. By defining `proj` at the group level, users can:

1. **Reduce redundancy**: Avoid duplicating identical CRS metadata across multiple arrays
2. **Ensure consistency**: Guarantee that all related arrays use the same CRS definition
3. **Simplify management**: Update CRS metadata in one location rather than across many arrays
4. **Match common practice**: Align with how geospatial tools like GDAL organize multi-band rasters and how formats like NetCDF/HDF5 structure data

This pattern is especially valuable for satellite imagery, climate models, and other geospatial datasets where dozens or hundreds of arrays share the same CRS.

### Why does the `proj` convention not support multi-level inheritance (e.g., from a group to grandchild arrays)?

Limiting inheritance to direct children keeps the convention simple and predictable:

1. **Clear scope**: Users can immediately understand which arrays inherit CRS metadata by looking at the group's direct children
2. **Avoid ambiguity**: Multi-level inheritance would require complex rules for handling intermediate groups that may or may not define their own CRS
3. **Explicit organization**: Zarr hierarchies can be arbitrarily deep; limiting inheritance to one level encourages intentional data organization
4. **Implementation simplicity**: Parsers only need to check one level up, not traverse the entire hierarchy

If nested groups need the same CRS, users can either:

- Define `proj` at each group level where needed (e.g., multiscale datasets)
- Restructure their hierarchy to keep related arrays as direct children of a common parent

### Why does the `proj` convention support child arrays overriding parent group CRS definitions?

Array-level overrides provide necessary flexibility for real-world use cases:

1. **Mixed CRSs**: An array might be reprojected to a different CRS than the group default
2. **Legacy data migration**: When importing data, some arrays might have unique CRS definitions that need preservation
3. **Specialized processing**: Some arrays may require different CRS representations (e.g., using WKT2 instead of a CRS identifier)

Without override capability, users would be forced to create separate groups for each CRS variation, leading to unnecessarily fragmented hierarchies.

## Acknowledgments

The template is based on the [STAC extensions template](https://github.com/stac-extensions/template/blob/main/README.md).

The convention was copied and modified from [zarr-extensions pull request #21](https://github.com/zarr-developers/zarr-extensions/pull/21) and the [EOPF-Explorer data model](https://github.com/EOPF-Explorer/data-model/tree/main/attributes/geo/proj).
