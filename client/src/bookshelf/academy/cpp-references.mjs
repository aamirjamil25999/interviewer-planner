// JSCPP supports fixed arrays. All cases here have at most 128 output slots.
// The other five chapters need nullable results or variable numbers of input arrays.
export const cppReferences = {
  'linear-search': `
    for(int i=0;i<n;++i) if(input[i]==7) return i;
    return -1;`,
  'binary-search': `
    int lo=0, hi=n-1;
    while(lo<=hi) {
      int mid=(lo+hi)/2;
      if(input[mid]==9) return mid;
      if(input[mid]<9) lo=mid+1;
      else hi=mid-1;
    }
    return -1;`,
  'lower-bound': `
    int lo=0, hi=n;
    while(lo<hi) {
      int mid=(lo+hi)/2;
      if(input[mid]<5) lo=mid+1;
      else hi=mid;
    }
    return lo;`,
  'two-pointers': `
    int i=0,j=n-1;
    while(i<j) {
      int sum=input[i]+input[j];
      if(sum==10) return 1;
      if(sum<10) i++;
      else j--;
    }
    return 0;`,
  'running-sum': `
    int sum=0;
    for(int i=0;i<n;++i) {
      sum+=input[i];
      output[i]=sum;
    }
    return n;`,
  stack: `
    int depth=0;
    for(int i=0;i<n;++i) {
      if(input[i]=='(') depth++;
      else depth--;
      if(depth<0) return 0;
    }
    if(depth==0) return 1;
    return 0;`,
  queue: `
    int head=0, count=0;
    for(int i=0;i<n;++i) {
      if(input[i]==0) {
        while(head<i && input[head]==0) head++;
        if(head<i) {
          output[count]=input[head];
          count++;
          head++;
        }
      }
    }
    return count;`,
  'linked-list': `
    int pos=0,count=0;
    while(pos!=-1) {
      output[count]=pos;
      count++;
      pos=input[pos];
    }
    return count;`,
  'bubble-sort': `
    for(int i=0;i<n;++i) output[i]=input[i];
    for(int end=n-1;end>0;--end) {
      for(int j=0;j<end;++j) {
        if(output[j]>output[j+1]) {
          int temp=output[j];
          output[j]=output[j+1];
          output[j+1]=temp;
        }
      }
    }
    return n;`,
  'insertion-sort': `
    for(int i=0;i<n;++i) {
      int j=i;
      while(j>0) {
        if(output[j-1]<=input[i]) break;
        output[j]=output[j-1];
        j--;
      }
      output[j]=input[i];
    }
    return n;`,
  merge: `
    int i=0,j=0,k=0;
    while(i<n && j<m) {
      if(a[i]<=b[j]) { output[k]=a[i]; i++; }
      else { output[k]=b[j]; j++; }
      k++;
    }
    while(i<n) { output[k]=a[i]; i++; k++; }
    while(j<m) { output[k]=b[j]; j++; k++; }
    return k;`,
  recursion: `
    if(input==0) return 0;
    return input+solve(input-1);`,
  'dynamic-programming': `
    int prev=1, cur=1;
    for(int i=2;i<=input;++i) {
      int next=prev+cur;
      prev=cur;
      cur=next;
    }
    return cur;`,
  'binary-tree': `
    if(n==0) return 0;
    int pending[128];
    pending[0]=0;
    int count=0, size=1;
    while(size>0) {
      size--;
      int pos=pending[size];
      output[count]=input[pos];
      count++;
      if(2*pos+2<n) {pending[size]=2*pos+2; size++;}
      if(2*pos+1<n) {pending[size]=2*pos+1; size++;}
    }
    return count;`,
  bitwise: `
    int bits=0;
    while(input>0) {
      bits+=input&1;
      input=input>>1;
    }
    return bits;`,
}

export function cppSolution(slug, args) {
  return Object.hasOwn(cppReferences, slug) ? 'int solve(' + args + ') {' + cppReferences[slug] + '\n}' : null
}
