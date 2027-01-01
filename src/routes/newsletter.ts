import { data } from 'react-router'
import { receiveSubscription } from '../server/public-forms.server'
import type { Route } from './+types/newsletter'

export async function action({ request }: Route.ActionArgs) {
  return data({ result: await receiveSubscription(request) })
}
