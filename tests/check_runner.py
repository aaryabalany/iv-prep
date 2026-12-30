"""Exercise all Java problems through the local Spring Boot and Piston servers."""
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[1]
problems = {p.parent.name:json.loads(p.read_text()) for p in (root/'problems').glob('*/*/meta.json')}

def submit(key, source):
    body = json.dumps(dict(problemId=key, sourceCode=source)).encode()
    req = Request('http://127.0.0.1:8081/api/execute', data=body,
                  headers={'Content-Type':'application/json'})
    with urlopen(req, timeout=120) as res:
        return json.load(res)

def solution(key):
    problem = problems[key]
    body = {
        'two-sum': '''for (int i=0;i<nums.length;i++)
            for (int j=i+1;j<nums.length;j++)
                if (nums[i]+nums[j]==target) return new int[]{j,i};
            return new int[0];''',
        'binary-search': 'int i=Arrays.binarySearch(nums,target); return i<0 ? -1 : i;',
        'subsets': '''List<List<Integer>> all = new ArrayList<>();
            all.add(List.of());
            for(int n:nums) for(int i=all.size()-1;i>=0;i--){
                List<Integer> s=new ArrayList<>(all.get(i)); s.add(0,n); all.add(s);
            }
            return List.copyOf(all);''',
        'number-of-islands': '''int n=0;
            for(int i=0;i<grid.length;i++) for(int j=0;j<grid[i].length;j++)
                if(grid[i][j]=='1'){mark(grid,i,j);n++;}
            return n;
        }
        void mark(char[][] grid,int i,int j) {
            if(i<0||j<0||i>=grid.length||j>=grid[i].length||grid[i][j]!='1')return;
            grid[i][j]='0'; mark(grid,i+1,j);mark(grid,i-1,j);mark(grid,i,j+1);mark(grid,i,j-1);''',
        'climbing-stairs': 'int a=1,b=1; while(n-->0){int t=b; b+=a; a=t;} return a;',
        'kth-largest-element': 'Arrays.sort(nums); return nums[nums.length-k];',
        'reverse-linked-list': '''ListNode prev=null;
            while(head!=null){ListNode t=head.next; head.next=prev; prev=head; head=t;}
            return prev;''',
        'longest-substring-without-repeating': '''int best=0;
            for(int i=0;i<s.length();i++){Set<Character> set=new HashSet<>();
                for(int j=i;j<s.length() && set.add(s.charAt(j));j++);
                best=Math.max(best,set.size());}
            return best;''',
        'maximum-depth-of-binary-tree': 'return root==null ? 0 : 1+Math.max(maxDepth(root.left), maxDepth(root.right));',
        'valid-parentheses': '''String last; do{last=s;s=s.replace("()","").replace("[]","").replace("{}","");}
            while(!last.equals(s));return s.isEmpty();''',
        'valid-palindrome': '''String t=s.toLowerCase().replaceAll("[^a-z0-9]","");
            return t.equals(new StringBuilder(t).reverse().toString());''',
    }
    if key=='print-in-order':
        return '''import java.util.concurrent.*;
        class Foo {
            CountDownLatch a=new CountDownLatch(1), b=new CountDownLatch(1);
            void first(Runnable f) throws InterruptedException { f.run(); a.countDown(); }
            void second(Runnable f) throws InterruptedException { a.await(); f.run(); b.countDown(); }
            void third(Runnable f) throws InterruptedException { b.await(); f.run(); }
        }'''
    if key in ('design-parking-lot','implement-hashmap'):
        example = re.search(r'```java\n(.*?)```',problem['editorial'],re.S)[1]
        return example if key=='design-parking-lot' else 'class MyHashMap {\n'+example+'\n}'
    return problem['template'].replace('// your code here',body[key])

if __name__=='__main__':
    failures=[]
    total=0
    for key, p in sorted(problems.items()):
        if p['category']=='jvm-gc': continue
        result=submit(key,solution(key))
        count=len(p['visibleTests'])+len(p['hiddenTests'])
        total+=count
        ok=result['allPassed'] and count==result['passedCount']==len(result['results'])
        hidden=[r for r in result['results'] if r['hidden']]
        ok=ok and len(hidden)==len(p['hiddenTests']) and all(not r[f] for r in hidden
            for f in ('stdout','expectedOutput','stderr','compileOutput'))
        print(key, result['passedCount'], '/', count, 'OK' if ok else str(result)[:640],flush=True)
        if not ok: failures.append(key)
    assert not failures, failures
    print(total,'cases passed. Checking failures and hidden cases.')
    for code, expected in [('return new int[0];','Wrong Answer'), ('return ;','Compilation Error'),
                           ('throw new IllegalArgumentException();','Runtime Error')]:
        r=submit('two-sum',problems['two-sum']['template'].replace('// your code here',code))
        assert not r['allPassed'] and r['results'][0]['status']==expected, r
    r=submit('climbing-stairs',problems['climbing-stairs']['template'].replace('// your code here','return n;'))
    assert not r['allPassed'] and r['passedCount']==3 and r['totalCount']==5, r
    print('Error and hidden-case checks passed')
