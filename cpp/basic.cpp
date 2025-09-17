#include<iostream>
#include<conio.h>

class student 
{
    private:    
    int age;
    int rollno;
    char name[20];
    float marks;

    public:
    void getdata();
    
    void display();

};

void student::getdata()
{
    std::cout << "Enter name: ";
    std::cin >> name;
    std::cout << "Enter roll number: ";
    std::cin >> rollno;
    std::cout << "Enter age: ";
    std::cin >> age;
    std::cout << "Enter marks: ";
    std::cin >> marks;
}
void student::display()
{
    std::cout << "\nName: " << name;
    std::cout << "\nRoll Number: " << rollno;
    std::cout << "\nAge: " << age;
    std::cout << "\nMarks: " << marks << std::endl;
    std::cout << "------------------------" << std::endl;
    std::cout << "Student details displayed successfully!" << std::endl;
}

int main()
{
    student s;
    s.getdata();
    s.display();
    getch();
    return 0;
}   
