import type {Props} from './main'
import type {Row} from '../../packages/data'
export const features={}
export function Review({r}:Props&{r:Row}){return <pre>{r.code}</pre>}
export function Connections(props:Props){return null}


