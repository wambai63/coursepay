/** An error that maps directly to an HTTP response */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Optional field the error belongs to, so forms can show it inline */
    public field?: string,
  ) {
    super(message)
  }
}

export const notFound = (what = 'Resource') => new HttpError(404, `${what} not found`)
