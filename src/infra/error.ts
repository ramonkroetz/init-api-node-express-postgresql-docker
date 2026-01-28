type AppErrorProps = {
  codes: string[]
  statusCode: number
}

export class AppError {
  codes: string[]
  statusCode: number

  constructor({ statusCode, codes }: AppErrorProps) {
    this.codes = codes
    this.statusCode = statusCode
  }

  toJSON(): AppErrorProps {
    return {
      codes: this.codes,
      statusCode: this.statusCode,
    }
  }
}

export function createAppError(error: unknown) {
  if (error instanceof AppError) {
    return error
  }

  if (error instanceof Error) {
    return new AppError({
      statusCode: 500,
      codes: ['INTERNAL_SERVER_ERROR'],
    })
  }

  return new AppError({
    statusCode: 500,
    codes: ['INTERNAL_SERVER_ERROR'],
  })
}
