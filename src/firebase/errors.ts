export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;
  constructor(context: SecurityRuleContext) {
    const message = `FirestorePermissionError: Insufficient permissions to ${context.operation} at path: ${context.path}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }

  public toString(): string {
    return `${this.message}\n${JSON.stringify(this.context, null, 2)}`;
  }
}
