import SystemsScreen, {type SystemsSearchParams} from "../SystemsScreen";
import {systemsMetadata} from "../routeInfo";
export const metadata=systemsMetadata('products');
export default function Page({searchParams}:{searchParams:SystemsSearchParams}){return <SystemsScreen searchParams={searchParams} route="products"/>}
