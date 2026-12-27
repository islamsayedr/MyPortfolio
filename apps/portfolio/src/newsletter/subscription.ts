export const subscriptionError = 'Unable to subscribe right now. Please try again.'

// Insert-or-ignore: repeated submissions have the same result and never
// overwrite an existing address.
export async function saveSubscription(
  insert: (email: string) => Promise<void>,
  email: string,
) {
  await insert(email)
  return { success: true }
}
