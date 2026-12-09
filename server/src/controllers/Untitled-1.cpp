
#include <iostream>
using namespace std;

class Student {
public:
    string name;
    int roll;

    void display() {
        cout << name << " " << roll << endl;
    }
};

int main() {

    Student s1, s2, s3;

    s1.name = "Sumit";
    s1.roll = 101;

    s2.name = "Rahul";
    s2.roll = 102;

    s3.name = "Aman";
    s3.roll = 103;

    s1.display();
    s2.display();
    s3.display();

    return 0;
}
