# Why the build took 100 seconds

This sample CI report uses fictional job times. Replace them with the durations from your own build.

## Which job held up the release?

After checkout, tests and lint started together. Packaging waited for both to finish.

```mermaid
flowchart LR
  A[Checkout] --> B[Tests]
  A --> C[Lint]
  B --> D[Package]
  C --> D
```

| Job | Duration | Starts after |
| --- | ---: | --- |
| Checkout | 10 s | Start |
| Tests | 70 s | Checkout |
| Lint | 25 s | Checkout |
| Package | 20 s | Both checks |

## Wall time

With both runners available and no queue time, the slower parallel job sets the pace.

$$
T = 10 + \max(70, 25) + 20 = 100\,\mathrm{s}
$$

## What would save time?

Making lint ten seconds faster saves no wall time here. Making tests ten seconds faster brings the build down to 90 seconds.

```js
const seconds = (tests, lint) => 10 + Math.max(tests, lint) + 20
console.log(seconds(70, 15)) // 100
console.log(seconds(60, 25)) // 90
```

## Next run

- [ ] Record queue time separately from job duration.
- [ ] Check whether tests and lint actually overlap.
- [ ] Compare the predicted time with the full run.
