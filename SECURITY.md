# Security and privacy · Sécurité et vie privée

**Report a vulnerability · Signaler une faille:** use *Security → Report a vulnerability* in this repository. Please do not open a public issue.

| Protection | Detail |
|---|---|
| No data collection | No account, cookie, analytics or server. Settings, journal and added theories stay in your browser |
| No network | A content security policy blocks every connection except a local AI on `localhost` |
| Two local exceptions | `worker-src blob:` runs the page's own engine in the background; `media-src blob:` replays a video you just recorded |
| Shared links | Every value from a link is checked against the slider limits; formulas go through the same parser |
| No code execution from formulas | Formulas go through a strict parser with a fixed list of names; `eval` is never used |
| No HTML injection | Text from users, catalogues and AIs is escaped before display |
| Bounded tools | Each AI tool checks argument names, types and ranges. The MCP server cannot read your files, write files or reach the network |
| No dependency | Nothing to install, so no supply chain |

Known trade-off: the page is one file, so its policy allows inline scripts. Only download it from this repository.

*Aucune donnée n’est collectée. Les formules sont analysées, jamais exécutées. Le serveur pour IA ne peut ni lire tes fichiers, ni en écrire, ni accéder au réseau.*
